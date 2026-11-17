"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Repeat, Plus } from "lucide-react"
import { toast } from "sonner"

import { Can } from "@hr/components/auth/can"
import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { ConfirmDialog } from "@hr/components/shared/confirm-dialog"
import { EmptyState } from "@hr/components/shared/empty-state"
import { LoadingSkeleton } from "@hr/components/shared/loading-state"
import { StatusBadge } from "@hr/components/shared/status-badge"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent } from "@hr/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@hr/components/ui/table"
import {
  REPLACEMENT_STATUS_LABELS,
  REPLACEMENT_STATUSES,
  replacementStatusTone,
  type ReplacementStatus,
} from "@hr/constants/replacements"
import { PERMISSIONS } from "@hr/constants/permissions"
import { paths, replacementEditPath } from "@hr/constants/paths"
import { NativeSelect } from "@hr/features/organization/native-select"
import { ListFilters, useListParams } from "@hr/features/organization/list-filters"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { getErrorMessage } from "@hr/services/http"
import { joiningKeys, listJoinings } from "@hr/services/joinings"
import { deleteReplacement, listReplacements, replacementKeys } from "@hr/services/replacements"
import type { ReplacementCase } from "@hr/types/replacements"

export function ReplacementList() {
  const queryClient = useQueryClient()
  const { searchParams, replaceParams, setPage } = useListParams()
  const [pendingDelete, setPendingDelete] = useState<ReplacementCase | null>(null)
  const [working, setWorking] = useState(false)

  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)
  const search = searchParams.get("q") || undefined
  const joiningId = searchParams.get("joiningId") || undefined
  const status = (searchParams.get("status") || undefined) as ReplacementStatus | undefined

  const queryInput = useMemo(
    () => ({
      search,
      joiningId,
      status: REPLACEMENT_STATUSES.includes(status as ReplacementStatus) ? status : undefined,
      page,
      limit: 10,
    }),
    [joiningId, page, search, status]
  )

  const query = useQuery({
    queryKey: replacementKeys.list(queryInput),
    queryFn: () => listReplacements(queryInput),
  })

  const joiningsQuery = useQuery({
    queryKey: joiningKeys.list({ limit: 50 }),
    queryFn: () => listJoinings({ limit: 50 }),
  })

  const items = query.data?.items ?? []
  const hasFilters = Boolean(search || joiningId || queryInput.status)
  const newParams = new URLSearchParams()
  if (joiningId) newParams.set("joiningId", joiningId)
  const serialized = newParams.toString()
  const newHref = serialized ? `${paths.replacementNew}?${serialized}` : paths.replacementNew

  async function confirmDelete() {
    if (!pendingDelete) return
    setWorking(true)
    try {
      await deleteReplacement(pendingDelete.id)
      await queryClient.invalidateQueries({ queryKey: replacementKeys.all })
      toast.success("Replacement case deleted")
      setPendingDelete(null)
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete this replacement case"))
    } finally {
      setWorking(false)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Recruitment consultancy"
        title="Replacements"
        description="Track replacement requests after a joining fails during guarantee."
        actions={
          <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
            <Button nativeButton={false} render={<Link href={newHref} />}>
              <Plus />
              Open replacement
            </Button>
          </Can>
        }
      />

      <div className="space-y-4">
        <ListFilters
          searchPlaceholder="Filter by joining or status"
          extra={
            <>
              <NativeSelect
                value={joiningId ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("joiningId")
                    else params.set("joiningId", event.target.value)
                  })
                }}
              >
                <option value="all">All joinings</option>
                {(joiningsQuery.data?.items ?? []).map((joining) => (
                  <option key={joining.id} value={joining.id}>
                    {joining.candidate?.name || "Candidate"} ·{" "}
                    {joining.client?.companyName || "Client"}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                value={queryInput.status ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("status")
                    else params.set("status", event.target.value)
                  })
                }}
              >
                <option value="all">All statuses</option>
                {REPLACEMENT_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {REPLACEMENT_STATUS_LABELS[value]}
                  </option>
                ))}
              </NativeSelect>
            </>
          }
        />

        {query.isLoading ? (
          <LoadingSkeleton rows={6} />
        ) : query.isError ? (
          <QueryErrorState
            message={getErrorMessage(query.error, "Unable to load replacements")}
            onRetry={() => query.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Repeat}
            title={hasFilters ? "No replacements match" : "No replacement cases yet"}
            description={
              hasFilters
                ? "Try a different filter."
                : "Open a replacement case when a joining needs to be replaced."
            }
            action={
              hasFilters ? null : (
                <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                  <Button nativeButton={false} render={<Link href={newHref} />}>
                    Open replacement
                  </Button>
                </Can>
              )
            }
          />
        ) : (
          <>
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Original candidate</TableHead>
                      <TableHead>Replacement</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead>Eligibility</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((replacement) => (
                      <TableRow key={replacement.id}>
                        <TableCell>
                          <p className="font-medium">{replacement.candidate?.name || "—"}</p>
                          <p className="text-xs text-muted-foreground">
                            {replacement.client?.companyName || "—"}
                          </p>
                        </TableCell>
                        <TableCell>
                          <p>{replacement.replacementCandidate?.name || "Not assigned"}</p>
                          <p className="text-xs text-muted-foreground">
                            Requested {replacement.replacementRequestedDate || "—"}
                          </p>
                        </TableCell>
                        <TableCell>{replacement.replacementReasonLabel}</TableCell>
                        <TableCell>
                          {replacement.eligibilityResult ? (
                            <div title={replacement.eligibilityReasons.join("\n")}>
                              <StatusBadge
                                label={replacement.eligibilityResultLabel}
                                tone={replacement.eligibilityResult === "APPROVED" ? "success" : replacement.eligibilityResult === "NOT_ELIGIBLE" ? "danger" : "warning"}
                              />
                              {replacement.eligibilityReasons[0] ? (
                                <p className="mt-1 max-w-56 truncate text-xs text-muted-foreground">{replacement.eligibilityReasons[0]}</p>
                              ) : null}
                            </div>
                          ) : "—"}
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={replacement.statusLabel}
                            tone={replacementStatusTone(replacement.status)}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={<Link href={replacementEditPath(replacement.id)} />}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setPendingDelete(replacement)}
                              >
                                Delete
                              </Button>
                            </Can>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <ListPagination
              page={query.data?.page ?? page}
              totalPages={query.data?.totalPages ?? 1}
              total={query.data?.total ?? 0}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open && !working) setPendingDelete(null)
        }}
        title="Delete this replacement case?"
        description="This replacement case will be removed."
        confirmLabel="Delete"
        tone="danger"
        confirming={working}
        onConfirm={confirmDelete}
      />
    </PageContainer>
  )
}

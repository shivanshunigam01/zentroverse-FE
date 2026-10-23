"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Shield, Plus } from "lucide-react"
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
  RETENTION_STATUS_LABELS,
  RETENTION_STATUSES,
  guaranteeMilestoneTone,
  retentionStatusTone,
  type RetentionStatus,
} from "@hr/constants/guarantees"
import { PERMISSIONS } from "@hr/constants/permissions"
import { guaranteeEditPath, paths } from "@hr/constants/paths"
import { NativeSelect } from "@hr/features/organization/native-select"
import { ListFilters, useListParams } from "@hr/features/organization/list-filters"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { getErrorMessage } from "@hr/services/http"
import { deleteGuarantee, guaranteeKeys, listGuarantees } from "@hr/services/guarantees"
import { joiningKeys, listJoinings } from "@hr/services/joinings"
import type { GuaranteeFollowUp } from "@hr/types/guarantees"

export function GuaranteeList() {
  const queryClient = useQueryClient()
  const { searchParams, replaceParams, setPage } = useListParams()
  const [pendingDelete, setPendingDelete] = useState<GuaranteeFollowUp | null>(null)
  const [working, setWorking] = useState(false)

  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)
  const search = searchParams.get("q") || undefined
  const joiningId = searchParams.get("joiningId") || undefined
  const retentionStatus = (searchParams.get("retentionStatus") || undefined) as
    | RetentionStatus
    | undefined

  const queryInput = useMemo(
    () => ({
      search,
      joiningId,
      retentionStatus: RETENTION_STATUSES.includes(retentionStatus as RetentionStatus)
        ? retentionStatus
        : undefined,
      page,
      limit: 10,
    }),
    [joiningId, page, retentionStatus, search]
  )

  const query = useQuery({
    queryKey: guaranteeKeys.list(queryInput),
    queryFn: () => listGuarantees(queryInput),
  })

  const joiningsQuery = useQuery({
    queryKey: joiningKeys.list({ limit: 50 }),
    queryFn: () => listJoinings({ limit: 50 }),
  })

  const items = query.data?.items ?? []
  const hasFilters = Boolean(search || joiningId || queryInput.retentionStatus)
  const newParams = new URLSearchParams()
  if (joiningId) newParams.set("joiningId", joiningId)
  const serialized = newParams.toString()
  const newHref = serialized ? `${paths.guaranteeNew}?${serialized}` : paths.guaranteeNew

  async function confirmDelete() {
    if (!pendingDelete) return
    setWorking(true)
    try {
      await deleteGuarantee(pendingDelete.id)
      await queryClient.invalidateQueries({ queryKey: guaranteeKeys.all })
      toast.success("Guarantee tracking deleted")
      setPendingDelete(null)
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete this guarantee"))
    } finally {
      setWorking(false)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Recruitment consultancy"
        title="Guarantee"
        description="Track 30/60/90-day replacement guarantee and retention after joining."
        actions={
          <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
            <Button nativeButton={false} render={<Link href={newHref} />}>
              <Plus />
              Record guarantee
            </Button>
          </Can>
        }
      />

      <div className="space-y-4">
        <ListFilters
          searchPlaceholder="Filter by joining or retention"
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
                value={queryInput.retentionStatus ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("retentionStatus")
                    else params.set("retentionStatus", event.target.value)
                  })
                }}
              >
                <option value="all">All retention statuses</option>
                {RETENTION_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {RETENTION_STATUS_LABELS[value]}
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
            message={getErrorMessage(query.error, "Unable to load guarantees")}
            onRetry={() => query.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Shield}
            title={hasFilters ? "No guarantees match" : "No guarantee tracking yet"}
            description={
              hasFilters
                ? "Try a different filter."
                : "Start guarantee tracking after a candidate joins."
            }
            action={
              hasFilters ? null : (
                <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                  <Button nativeButton={false} render={<Link href={newHref} />}>
                    Record guarantee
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
                      <TableHead>Candidate</TableHead>
                      <TableHead>Window</TableHead>
                      <TableHead>Milestones</TableHead>
                      <TableHead>Retention</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((guarantee) => (
                      <TableRow key={guarantee.id}>
                        <TableCell>
                          <p className="font-medium">{guarantee.candidate?.name || "—"}</p>
                          <p className="text-xs text-muted-foreground">
                            {guarantee.client?.companyName || "—"}
                          </p>
                        </TableCell>
                        <TableCell>
                          <p>
                            {guarantee.guaranteeStartDate || "—"} → {guarantee.guaranteeEndDate || "—"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Joined {guarantee.joiningDate || "—"}
                            {guarantee.replacementPeriodDays != null
                              ? ` · ${guarantee.replacementPeriodDays} day period`
                              : ""}
                          </p>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {guarantee.milestone30Enabled !== false ? (
                              <StatusBadge
                                label={`30 · ${guarantee.milestone30.statusLabel}`}
                                tone={guaranteeMilestoneTone(guarantee.milestone30.status)}
                              />
                            ) : (
                              <StatusBadge label="30 disabled" tone="muted" />
                            )}
                            {guarantee.milestone60Enabled !== false ? (
                              <StatusBadge
                                label={`60 · ${guarantee.milestone60.statusLabel}`}
                                tone={guaranteeMilestoneTone(guarantee.milestone60.status)}
                              />
                            ) : (
                              <StatusBadge label="60 disabled" tone="muted" />
                            )}
                            {guarantee.milestone90Enabled !== false ? (
                              <StatusBadge
                                label={`90 · ${guarantee.milestone90.statusLabel}`}
                                tone={guaranteeMilestoneTone(guarantee.milestone90.status)}
                              />
                            ) : (
                              <StatusBadge label="90 disabled" tone="muted" />
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={guarantee.retentionStatusLabel}
                            tone={retentionStatusTone(guarantee.retentionStatus)}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={<Link href={guaranteeEditPath(guarantee.id)} />}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setPendingDelete(guarantee)}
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
        title="Delete this guarantee?"
        description="This guarantee tracking record will be removed."
        confirmLabel="Delete"
        tone="danger"
        confirming={working}
        onConfirm={confirmDelete}
      />
    </PageContainer>
  )
}

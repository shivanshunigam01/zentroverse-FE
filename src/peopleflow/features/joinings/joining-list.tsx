"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { UserCheck, Plus } from "lucide-react"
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
  JOINING_CONFIRMATION_STATUS_LABELS,
  JOINING_CONFIRMATION_STATUSES,
  joiningConfirmationStatusTone,
  type JoiningConfirmationStatus,
} from "@hr/constants/joinings"
import { PERMISSIONS } from "@hr/constants/permissions"
import { joiningEditPath, paths } from "@hr/constants/paths"
import { NativeSelect } from "@hr/features/organization/native-select"
import { ListFilters, useListParams } from "@hr/features/organization/list-filters"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { getErrorMessage } from "@hr/services/http"
import { deleteJoining, joiningKeys, listJoinings } from "@hr/services/joinings"
import { listOffers, offerKeys } from "@hr/services/offers"
import type { Joining } from "@hr/types/joinings"

export function JoiningList() {
  const queryClient = useQueryClient()
  const { searchParams, replaceParams, setPage } = useListParams()
  const [pendingDelete, setPendingDelete] = useState<Joining | null>(null)
  const [working, setWorking] = useState(false)

  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)
  const search = searchParams.get("q") || undefined
  const offerId = searchParams.get("offerId") || undefined
  const status = (searchParams.get("status") || undefined) as JoiningConfirmationStatus | undefined

  const queryInput = useMemo(
    () => ({
      search,
      offerId,
      status: JOINING_CONFIRMATION_STATUSES.includes(status as JoiningConfirmationStatus)
        ? status
        : undefined,
      page,
      limit: 10,
    }),
    [offerId, page, search, status]
  )

  const query = useQuery({
    queryKey: joiningKeys.list(queryInput),
    queryFn: () => listJoinings(queryInput),
  })

  const offersQuery = useQuery({
    queryKey: offerKeys.list({ limit: 50 }),
    queryFn: () => listOffers({ limit: 50 }),
  })

  const items = query.data?.items ?? []
  const hasFilters = Boolean(search || offerId || queryInput.status)
  const newParams = new URLSearchParams()
  if (offerId) newParams.set("offerId", offerId)
  const serialized = newParams.toString()
  const newHref = serialized ? `${paths.joiningNew}?${serialized}` : paths.joiningNew

  async function confirmDelete() {
    if (!pendingDelete) return
    setWorking(true)
    try {
      await deleteJoining(pendingDelete.id)
      await queryClient.invalidateQueries({ queryKey: joiningKeys.all })
      toast.success("Joining deleted")
      setPendingDelete(null)
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete this joining"))
    } finally {
      setWorking(false)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Recruitment consultancy"
        title="Joining"
        description="Confirm expected join, joined, no-show, or withdrawn against an offer."
        actions={
          <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
            <Button nativeButton={false} render={<Link href={newHref} />}>
              <Plus />
              Record joining
            </Button>
          </Can>
        }
      />

      <div className="space-y-4">
        <ListFilters
          searchPlaceholder="Filter by offer or status"
          extra={
            <>
              <NativeSelect
                value={offerId ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("offerId")
                    else params.set("offerId", event.target.value)
                  })
                }}
              >
                <option value="all">All offers</option>
                {(offersQuery.data?.items ?? []).map((offer) => (
                  <option key={offer.id} value={offer.id}>
                    {offer.candidate?.name || "Candidate"} · {offer.offeredDesignation || "Offer"}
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
                {JOINING_CONFIRMATION_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {JOINING_CONFIRMATION_STATUS_LABELS[value]}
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
            message={getErrorMessage(query.error, "Unable to load joinings")}
            onRetry={() => query.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={UserCheck}
            title={hasFilters ? "No joinings match" : "No joinings yet"}
            description={
              hasFilters
                ? "Try a different filter."
                : "Record a joining confirmation after an offer is accepted."
            }
            action={
              hasFilters ? null : (
                <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                  <Button nativeButton={false} render={<Link href={newHref} />}>
                    Record joining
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
                      <TableHead>Client / mandate</TableHead>
                      <TableHead>Joining date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((joining) => (
                      <TableRow key={joining.id}>
                        <TableCell>
                          <p className="font-medium">{joining.candidate?.name || "—"}</p>
                          <p className="text-xs text-muted-foreground">
                            {joining.offer?.offeredDesignation || "—"}
                          </p>
                        </TableCell>
                        <TableCell>
                          <p>{joining.client?.companyName || "—"}</p>
                          <p className="text-xs text-muted-foreground">
                            {joining.mandate
                              ? `${joining.mandate.mandateNumber} · ${joining.mandate.position}`
                              : "—"}
                          </p>
                        </TableCell>
                        <TableCell>
                          <p>{joining.joiningDate || "—"}</p>
                          <p className="text-xs text-muted-foreground">
                            {joining.confirmedBy?.name
                              ? `Confirmed by ${joining.confirmedBy.name}`
                              : "Not confirmed"}
                            {joining.confirmationDate ? ` · ${joining.confirmationDate}` : ""}
                          </p>
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={joining.statusLabel}
                            tone={joiningConfirmationStatusTone(joining.status)}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={
                                  <Link href={`${paths.invoices}?joiningId=${joining.id}`} />
                                }
                              >
                                Invoice
                              </Button>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={
                                  <Link href={`${paths.guarantees}?joiningId=${joining.id}`} />
                                }
                              >
                                Guarantee
                              </Button>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={
                                  <Link href={`${paths.replacements}?joiningId=${joining.id}`} />
                                }
                              >
                                Replacement
                              </Button>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={<Link href={joiningEditPath(joining.id)} />}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setPendingDelete(joining)}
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
        title="Delete this joining?"
        description="This joining confirmation will be removed."
        confirmLabel="Delete"
        tone="danger"
        confirming={working}
        onConfirm={confirmDelete}
      />
    </PageContainer>
  )
}

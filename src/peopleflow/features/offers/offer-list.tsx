"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Handshake, Plus } from "lucide-react"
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
  JOINING_STATUS_LABELS,
  JOINING_STATUSES,
  joiningStatusTone,
  OFFER_STATUS_LABELS,
  OFFER_STATUSES,
  offerStatusTone,
  type JoiningStatus,
  type OfferStatus,
} from "@hr/constants/offers"
import { PERMISSIONS } from "@hr/constants/permissions"
import { offerEditPath, paths } from "@hr/constants/paths"
import { NativeSelect } from "@hr/features/organization/native-select"
import { ListFilters, useListParams } from "@hr/features/organization/list-filters"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { getErrorMessage } from "@hr/services/http"
import { deleteOffer, listOffers, offerKeys } from "@hr/services/offers"
import { listSubmissions, submissionKeys } from "@hr/services/submissions"
import type { Offer } from "@hr/types/offers"

function formatCtc(value: number) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value)
}

export function OfferList() {
  const queryClient = useQueryClient()
  const { searchParams, replaceParams, setPage } = useListParams()
  const [pendingDelete, setPendingDelete] = useState<Offer | null>(null)
  const [working, setWorking] = useState(false)

  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)
  const search = searchParams.get("q") || undefined
  const submissionId = searchParams.get("submissionId") || undefined
  const offerStatus = (searchParams.get("offerStatus") || undefined) as OfferStatus | undefined
  const joiningStatus = (searchParams.get("joiningStatus") || undefined) as JoiningStatus | undefined

  const queryInput = useMemo(
    () => ({
      search,
      submissionId,
      offerStatus: OFFER_STATUSES.includes(offerStatus as OfferStatus) ? offerStatus : undefined,
      joiningStatus: JOINING_STATUSES.includes(joiningStatus as JoiningStatus)
        ? joiningStatus
        : undefined,
      page,
      limit: 10,
    }),
    [joiningStatus, offerStatus, page, search, submissionId]
  )

  const query = useQuery({
    queryKey: offerKeys.list(queryInput),
    queryFn: () => listOffers(queryInput),
  })

  const submissionsQuery = useQuery({
    queryKey: submissionKeys.list({ limit: 50 }),
    queryFn: () => listSubmissions({ limit: 50 }),
  })

  const items = query.data?.items ?? []
  const hasFilters = Boolean(search || submissionId || queryInput.offerStatus || queryInput.joiningStatus)
  const newParams = new URLSearchParams()
  if (submissionId) newParams.set("submissionId", submissionId)
  const serialized = newParams.toString()
  const newHref = serialized ? `${paths.offerNew}?${serialized}` : paths.offerNew

  async function confirmDelete() {
    if (!pendingDelete) return
    setWorking(true)
    try {
      await deleteOffer(pendingDelete.id)
      await queryClient.invalidateQueries({ queryKey: offerKeys.all })
      toast.success("Offer deleted")
      setPendingDelete(null)
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete this offer"))
    } finally {
      setWorking(false)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Recruitment consultancy"
        title="Offers"
        description="Track offer, acceptance, and joining against client submissions."
        actions={
          <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
            <Button nativeButton={false} render={<Link href={newHref} />}>
              <Plus />
              Record offer
            </Button>
          </Can>
        }
      />

      <div className="space-y-4">
        <ListFilters
          searchPlaceholder="Filter by submission or status"
          extra={
            <>
              <NativeSelect
                value={submissionId ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("submissionId")
                    else params.set("submissionId", event.target.value)
                  })
                }}
              >
                <option value="all">All submissions</option>
                {(submissionsQuery.data?.items ?? []).map((submission) => (
                  <option key={submission.id} value={submission.id}>
                    {submission.candidate?.name || "Candidate"} ·{" "}
                    {submission.mandate?.mandateNumber || "Mandate"}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                value={queryInput.offerStatus ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("offerStatus")
                    else params.set("offerStatus", event.target.value)
                  })
                }}
              >
                <option value="all">All offer statuses</option>
                {OFFER_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {OFFER_STATUS_LABELS[value]}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                value={queryInput.joiningStatus ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("joiningStatus")
                    else params.set("joiningStatus", event.target.value)
                  })
                }}
              >
                <option value="all">All joining statuses</option>
                {JOINING_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {JOINING_STATUS_LABELS[value]}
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
            message={getErrorMessage(query.error, "Unable to load offers")}
            onRetry={() => query.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Handshake}
            title={hasFilters ? "No offers match" : "No offers yet"}
            description={
              hasFilters
                ? "Try a different filter."
                : "Record an offer after the client selects a submitted candidate."
            }
            action={
              hasFilters ? null : (
                <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                  <Button nativeButton={false} render={<Link href={newHref} />}>
                    Record offer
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
                      <TableHead>Offer</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Joining</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((offer) => (
                      <TableRow key={offer.id}>
                        <TableCell>
                          <p className="font-medium">{offer.candidate?.name || "—"}</p>
                          <p className="text-xs text-muted-foreground">
                            {offer.mandate
                              ? `${offer.mandate.mandateNumber} · ${offer.mandate.position}`
                              : "—"}
                          </p>
                        </TableCell>
                        <TableCell>
                          <p>{offer.offeredDesignation || "—"}</p>
                          <p className="text-xs text-muted-foreground">
                            CTC {formatCtc(offer.offeredCTC)}
                            {offer.offerDate ? ` · ${offer.offerDate}` : ""}
                          </p>
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={offer.offerStatusLabel}
                            tone={offerStatusTone(offer.offerStatus)}
                          />
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={offer.joiningStatusLabel}
                            tone={joiningStatusTone(offer.joiningStatus)}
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
                                  <Link href={`${paths.followUps}?offerId=${offer.id}`} />
                                }
                              >
                                Follow-up
                              </Button>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={
                                  <Link href={`${paths.joinings}?offerId=${offer.id}`} />
                                }
                              >
                                Joining
                              </Button>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={<Link href={offerEditPath(offer.id)} />}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setPendingDelete(offer)}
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
        title="Delete this offer?"
        description="This offer record will be removed."
        confirmLabel="Delete"
        tone="danger"
        confirming={working}
        onConfirm={confirmDelete}
      />
    </PageContainer>
  )
}

"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { PhoneCall, Plus } from "lucide-react"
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
  FOLLOW_UP_CANDIDATE_STATUS_LABELS,
  FOLLOW_UP_CANDIDATE_STATUSES,
  FOLLOW_UP_RISK_LEVEL_LABELS,
  FOLLOW_UP_RISK_LEVELS,
  FOLLOW_UP_TYPE_LABELS,
  FOLLOW_UP_TYPES,
  followUpCandidateStatusTone,
  followUpRiskTone,
  type FollowUpCandidateStatus,
  type FollowUpRiskLevel,
  type FollowUpType,
} from "@hr/constants/follow-ups"
import { PERMISSIONS } from "@hr/constants/permissions"
import { followUpEditPath, paths } from "@hr/constants/paths"
import { NativeSelect } from "@hr/features/organization/native-select"
import { ListFilters, useListParams } from "@hr/features/organization/list-filters"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { getErrorMessage } from "@hr/services/http"
import { deleteFollowUp, followUpKeys, listFollowUps } from "@hr/services/follow-ups"
import { listOffers, offerKeys } from "@hr/services/offers"
import type { PreJoiningFollowUp } from "@hr/types/follow-ups"

export function FollowUpList() {
  const queryClient = useQueryClient()
  const { searchParams, replaceParams, setPage } = useListParams()
  const [pendingDelete, setPendingDelete] = useState<PreJoiningFollowUp | null>(null)
  const [working, setWorking] = useState(false)

  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)
  const search = searchParams.get("q") || undefined
  const offerId = searchParams.get("offerId") || undefined
  const followUpType = (searchParams.get("followUpType") || undefined) as FollowUpType | undefined
  const riskLevel = (searchParams.get("riskLevel") || undefined) as FollowUpRiskLevel | undefined
  const candidateStatus = (searchParams.get("candidateStatus") || undefined) as
    | FollowUpCandidateStatus
    | undefined

  const queryInput = useMemo(
    () => ({
      search,
      offerId,
      followUpType: FOLLOW_UP_TYPES.includes(followUpType as FollowUpType)
        ? followUpType
        : undefined,
      riskLevel: FOLLOW_UP_RISK_LEVELS.includes(riskLevel as FollowUpRiskLevel)
        ? riskLevel
        : undefined,
      candidateStatus: FOLLOW_UP_CANDIDATE_STATUSES.includes(
        candidateStatus as FollowUpCandidateStatus
      )
        ? candidateStatus
        : undefined,
      page,
      limit: 10,
    }),
    [candidateStatus, followUpType, offerId, page, riskLevel, search]
  )

  const query = useQuery({
    queryKey: followUpKeys.list(queryInput),
    queryFn: () => listFollowUps(queryInput),
  })

  const offersQuery = useQuery({
    queryKey: offerKeys.list({ limit: 50 }),
    queryFn: () => listOffers({ limit: 50 }),
  })

  const items = query.data?.items ?? []
  const hasFilters = Boolean(
    search || offerId || queryInput.followUpType || queryInput.riskLevel || queryInput.candidateStatus
  )
  const newParams = new URLSearchParams()
  if (offerId) newParams.set("offerId", offerId)
  const serialized = newParams.toString()
  const newHref = serialized ? `${paths.followUpNew}?${serialized}` : paths.followUpNew

  async function confirmDelete() {
    if (!pendingDelete) return
    setWorking(true)
    try {
      await deleteFollowUp(pendingDelete.id)
      await queryClient.invalidateQueries({ queryKey: followUpKeys.all })
      toast.success("Follow-up deleted")
      setPendingDelete(null)
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete this follow-up"))
    } finally {
      setWorking(false)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Recruitment consultancy"
        title="Pre-joining follow-up"
        description="Track post-offer contact, joining probability, and drop-off risk."
        actions={
          <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
            <Button nativeButton={false} render={<Link href={newHref} />}>
              <Plus />
              Record follow-up
            </Button>
          </Can>
        }
      />

      <div className="space-y-4">
        <ListFilters
          searchPlaceholder="Filter by offer, type, or risk"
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
                value={queryInput.followUpType ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("followUpType")
                    else params.set("followUpType", event.target.value)
                  })
                }}
              >
                <option value="all">All types</option>
                {FOLLOW_UP_TYPES.map((value) => (
                  <option key={value} value={value}>
                    {FOLLOW_UP_TYPE_LABELS[value]}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                value={queryInput.candidateStatus ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("candidateStatus")
                    else params.set("candidateStatus", event.target.value)
                  })
                }}
              >
                <option value="all">All candidate statuses</option>
                {FOLLOW_UP_CANDIDATE_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {FOLLOW_UP_CANDIDATE_STATUS_LABELS[value]}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                value={queryInput.riskLevel ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("riskLevel")
                    else params.set("riskLevel", event.target.value)
                  })
                }}
              >
                <option value="all">All risk levels</option>
                {FOLLOW_UP_RISK_LEVELS.map((value) => (
                  <option key={value} value={value}>
                    {FOLLOW_UP_RISK_LEVEL_LABELS[value]}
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
            message={getErrorMessage(query.error, "Unable to load follow-ups")}
            onRetry={() => query.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={PhoneCall}
            title={hasFilters ? "No follow-ups match" : "No follow-ups yet"}
            description={
              hasFilters
                ? "Try a different filter."
                : "Record a follow-up after an offer to track joining risk."
            }
            action={
              hasFilters ? null : (
                <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                  <Button nativeButton={false} render={<Link href={newHref} />}>
                    Record follow-up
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
                      <TableHead>Follow-up</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Risk</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((followUp) => (
                      <TableRow key={followUp.id}>
                        <TableCell>
                          <p className="font-medium">{followUp.candidate?.name || "—"}</p>
                          <p className="text-xs text-muted-foreground">
                            {followUp.offer?.offeredDesignation || "—"}
                          </p>
                        </TableCell>
                        <TableCell>
                          <p>
                            {followUp.followUpTypeLabel}
                            {followUp.followUpDate ? ` · ${followUp.followUpDate}` : ""}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Probability {followUp.joiningProbability}/10
                            {followUp.nextFollowUpDate
                              ? ` · next ${followUp.nextFollowUpDate}`
                              : ""}
                          </p>
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={followUp.candidateStatusLabel}
                            tone={followUpCandidateStatusTone(followUp.candidateStatus)}
                          />
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={followUp.riskLevelLabel}
                            tone={followUpRiskTone(followUp.riskLevel)}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={<Link href={followUpEditPath(followUp.id)} />}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setPendingDelete(followUp)}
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
        title="Delete this follow-up?"
        description="This follow-up record will be removed."
        confirmLabel="Delete"
        tone="danger"
        confirming={working}
        onConfirm={confirmDelete}
      />
    </PageContainer>
  )
}

"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Plus, Send } from "lucide-react"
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
  isActiveSubmissionStatus,
  SUBMISSION_DUPLICATE_STATUS_LABELS,
  SUBMISSION_DUPLICATE_STATUSES,
  SUBMISSION_STATUS_LABELS,
  SUBMISSION_STATUSES,
  submissionDuplicateTone,
  submissionStatusTone,
  type SubmissionDuplicateStatus,
  type SubmissionStatus,
} from "@hr/constants/submissions"
import { PERMISSIONS } from "@hr/constants/permissions"
import { paths, submissionEditPath } from "@hr/constants/paths"
import { NativeSelect } from "@hr/features/organization/native-select"
import { ListFilters, useListParams } from "@hr/features/organization/list-filters"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { candidateKeys, listConsultancyCandidates } from "@hr/services/candidates"
import { getErrorMessage } from "@hr/services/http"
import { listMandates, mandateKeys } from "@hr/services/mandates"
import {
  deleteSubmission,
  listSubmissions,
  submissionKeys,
  updateSubmission,
} from "@hr/services/submissions"
import type { CandidateSubmission } from "@hr/types/submissions"

export function SubmissionList() {
  const queryClient = useQueryClient()
  const { searchParams, replaceParams, setPage } = useListParams()
  const [pendingDelete, setPendingDelete] = useState<CandidateSubmission | null>(null)
  const [pendingWithdraw, setPendingWithdraw] = useState<CandidateSubmission | null>(null)
  const [working, setWorking] = useState(false)

  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)
  const search = searchParams.get("q") || undefined
  const candidateId = searchParams.get("candidateId") || undefined
  const mandateId = searchParams.get("mandateId") || undefined
  const status = (searchParams.get("status") || undefined) as SubmissionStatus | undefined
  const duplicateStatus = (searchParams.get("duplicateStatus") || undefined) as
    | SubmissionDuplicateStatus
    | undefined

  const queryInput = useMemo(
    () => ({
      search,
      candidateId,
      mandateId,
      status: SUBMISSION_STATUSES.includes(status as SubmissionStatus) ? status : undefined,
      duplicateStatus: SUBMISSION_DUPLICATE_STATUSES.includes(
        duplicateStatus as SubmissionDuplicateStatus
      )
        ? duplicateStatus
        : undefined,
      page,
      limit: 10,
    }),
    [candidateId, duplicateStatus, mandateId, page, search, status]
  )

  const query = useQuery({
    queryKey: submissionKeys.list(queryInput),
    queryFn: () => listSubmissions(queryInput),
  })

  const candidatesQuery = useQuery({
    queryKey: candidateKeys.list({ limit: 50 }),
    queryFn: () => listConsultancyCandidates({ limit: 50 }),
  })

  const mandatesQuery = useQuery({
    queryKey: mandateKeys.list({ limit: 50 }),
    queryFn: () => listMandates({ limit: 50 }),
  })

  const items = query.data?.items ?? []
  const hasFilters = Boolean(
    search || candidateId || mandateId || queryInput.status || queryInput.duplicateStatus
  )
  const newParams = new URLSearchParams()
  if (candidateId) newParams.set("candidateId", candidateId)
  if (mandateId) newParams.set("mandateId", mandateId)
  const serialized = newParams.toString()
  const newHref = serialized ? `${paths.submissionNew}?${serialized}` : paths.submissionNew

  async function confirmDelete() {
    if (!pendingDelete) return
    setWorking(true)
    try {
      await deleteSubmission(pendingDelete.id)
      await queryClient.invalidateQueries({ queryKey: submissionKeys.all })
      toast.success("Submission deleted")
      setPendingDelete(null)
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete this submission"))
    } finally {
      setWorking(false)
    }
  }

  async function confirmWithdraw() {
    if (!pendingWithdraw) return
    setWorking(true)
    try {
      await updateSubmission(pendingWithdraw.id, { status: "WITHDRAWN" })
      await queryClient.invalidateQueries({ queryKey: submissionKeys.all })
      toast.success("Submission withdrawn")
      setPendingWithdraw(null)
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to withdraw this submission"))
    } finally {
      setWorking(false)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Recruitment consultancy"
        title="Candidate submissions"
        description="Track ownership and client review of candidates submitted against mandates."
        actions={
          <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
            <Button nativeButton={false} render={<Link href={newHref} />}>
              <Plus />
              Submit candidate
            </Button>
          </Can>
        }
      />

      <div className="space-y-4">
        <ListFilters
          searchPlaceholder="Filter by candidate, mandate, or status"
          extra={
            <>
              <NativeSelect
                value={candidateId ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("candidateId")
                    else params.set("candidateId", event.target.value)
                  })
                }}
              >
                <option value="all">All candidates</option>
                {(candidatesQuery.data?.items ?? []).map((candidate) => (
                  <option key={candidate.id} value={candidate.id}>
                    {candidate.name}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                value={mandateId ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("mandateId")
                    else params.set("mandateId", event.target.value)
                  })
                }}
              >
                <option value="all">All mandates</option>
                {(mandatesQuery.data?.items ?? []).map((mandate) => (
                  <option key={mandate.id} value={mandate.id}>
                    {mandate.mandateNumber} · {mandate.position}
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
                {SUBMISSION_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {SUBMISSION_STATUS_LABELS[value]}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                value={queryInput.duplicateStatus ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("duplicateStatus")
                    else params.set("duplicateStatus", event.target.value)
                  })
                }}
              >
                <option value="all">All duplicate checks</option>
                {SUBMISSION_DUPLICATE_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {SUBMISSION_DUPLICATE_STATUS_LABELS[value]}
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
            message={getErrorMessage(query.error, "Unable to load submissions")}
            onRetry={() => query.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Send}
            title={hasFilters ? "No submissions match" : "No submissions yet"}
            description={
              hasFilters
                ? "Try a different filter."
                : "Submit a candidate to a client mandate to start ownership."
            }
            action={
              hasFilters ? null : (
                <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                  <Button nativeButton={false} render={<Link href={newHref} />}>
                    Submit candidate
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
                      <TableHead>Status</TableHead>
                      <TableHead>Duplicate</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((submission) => (
                      <TableRow key={submission.id}>
                        <TableCell>
                          <p className="font-medium">{submission.candidate?.name || "—"}</p>
                          <p className="text-xs text-muted-foreground">
                            {submission.submittedBy?.name || "—"}
                            {submission.submittedAt ? ` · ${submission.submittedAt}` : ""}
                          </p>
                        </TableCell>
                        <TableCell>
                          <p>{submission.client?.companyName || "—"}</p>
                          <p className="text-xs text-muted-foreground">
                            {submission.mandate
                              ? `${submission.mandate.mandateNumber} · ${submission.mandate.position}`
                              : "—"}
                          </p>
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={submission.statusLabel}
                            tone={submissionStatusTone(submission.status)}
                          />
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={submission.duplicateStatusLabel}
                            tone={submissionDuplicateTone(submission.duplicateStatus)}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                              {isActiveSubmissionStatus(submission.status) ? (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setPendingWithdraw(submission)}
                                >
                                  Withdraw
                                </Button>
                              ) : null}
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={
                                  <Link
                                    href={`${paths.interviews}?submissionId=${submission.id}`}
                                  />
                                }
                              >
                                Interview
                              </Button>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={
                                  <Link href={`${paths.offers}?submissionId=${submission.id}`} />
                                }
                              >
                                Offer
                              </Button>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={<Link href={submissionEditPath(submission.id)} />}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setPendingDelete(submission)}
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
        title="Delete this submission?"
        description="This submission record will be removed."
        confirmLabel="Delete"
        tone="danger"
        confirming={working}
        onConfirm={confirmDelete}
      />

      <ConfirmDialog
        open={Boolean(pendingWithdraw)}
        onOpenChange={(open) => {
          if (!open && !working) setPendingWithdraw(null)
        }}
        title="Withdraw this submission?"
        description="The candidate will no longer be actively submitted against this mandate."
        confirmLabel="Withdraw"
        tone="danger"
        confirming={working}
        onConfirm={confirmWithdraw}
      />
    </PageContainer>
  )
}

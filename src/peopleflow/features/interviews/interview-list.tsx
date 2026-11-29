"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { CalendarClock, Plus } from "lucide-react"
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
  INTERVIEW_STATUS_LABELS,
  INTERVIEW_STATUSES,
  INTERVIEW_TYPE_LABELS,
  INTERVIEW_TYPES,
  interviewDecisionTone,
  interviewStatusTone,
  type InterviewStatus,
  type InterviewType,
} from "@hr/constants/interviews"
import { PERMISSIONS } from "@hr/constants/permissions"
import { interviewEditPath, paths } from "@hr/constants/paths"
import { NativeSelect } from "@hr/features/organization/native-select"
import { ListFilters, useListParams } from "@hr/features/organization/list-filters"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { getErrorMessage } from "@hr/services/http"
import { deleteInterview, interviewKeys, listInterviews } from "@hr/services/interviews"
import { listSubmissions, submissionKeys } from "@hr/services/submissions"
import type { Interview } from "@hr/types/interviews"

function formatWhen(iso: string) {
  if (!iso) return "—"
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date)
}

export function InterviewList() {
  const queryClient = useQueryClient()
  const { searchParams, replaceParams, setPage } = useListParams()
  const [pendingDelete, setPendingDelete] = useState<Interview | null>(null)
  const [working, setWorking] = useState(false)

  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)
  const search = searchParams.get("q") || undefined
  const submissionId = searchParams.get("submissionId") || undefined
  const status = (searchParams.get("status") || undefined) as InterviewStatus | undefined
  const interviewType = (searchParams.get("interviewType") || undefined) as InterviewType | undefined

  const queryInput = useMemo(
    () => ({
      search,
      submissionId,
      status: INTERVIEW_STATUSES.includes(status as InterviewStatus) ? status : undefined,
      interviewType: INTERVIEW_TYPES.includes(interviewType as InterviewType)
        ? interviewType
        : undefined,
      page,
      limit: 10,
    }),
    [interviewType, page, search, status, submissionId]
  )

  const query = useQuery({
    queryKey: interviewKeys.list(queryInput),
    queryFn: () => listInterviews(queryInput),
  })

  const submissionsQuery = useQuery({
    queryKey: submissionKeys.list({ limit: 50 }),
    queryFn: () => listSubmissions({ limit: 50 }),
  })

  const items = query.data?.items ?? []
  const hasFilters = Boolean(search || submissionId || queryInput.status || queryInput.interviewType)
  const newParams = new URLSearchParams()
  if (submissionId) newParams.set("submissionId", submissionId)
  const serialized = newParams.toString()
  const newHref = serialized ? `${paths.interviewNew}?${serialized}` : paths.interviewNew

  async function confirmDelete() {
    if (!pendingDelete) return
    setWorking(true)
    try {
      await deleteInterview(pendingDelete.id)
      await queryClient.invalidateQueries({ queryKey: interviewKeys.all })
      toast.success("Interview deleted")
      setPendingDelete(null)
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete this interview"))
    } finally {
      setWorking(false)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Recruitment consultancy"
        title="Interviews"
        description="Schedule rounds against a submission and capture interviewer feedback."
        actions={
          <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
            <Button nativeButton={false} render={<Link href={newHref} />}>
              <Plus />
              Schedule interview
            </Button>
          </Can>
        }
      />

      <div className="space-y-4">
        <ListFilters
          searchPlaceholder="Filter by submission, status, or type"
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
                {INTERVIEW_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {INTERVIEW_STATUS_LABELS[value]}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                value={queryInput.interviewType ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("interviewType")
                    else params.set("interviewType", event.target.value)
                  })
                }}
              >
                <option value="all">All types</option>
                {INTERVIEW_TYPES.map((value) => (
                  <option key={value} value={value}>
                    {INTERVIEW_TYPE_LABELS[value]}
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
            message={getErrorMessage(query.error, "Unable to load interviews")}
            onRetry={() => query.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            title={hasFilters ? "No interviews match" : "No interviews yet"}
            description={
              hasFilters
                ? "Try a different filter."
                : "Schedule a round after the candidate has been submitted to the client."
            }
            action={
              hasFilters ? null : (
                <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                  <Button nativeButton={false} render={<Link href={newHref} />}>
                    Schedule interview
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
                      <TableHead>When</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Client feedback deadline</TableHead>
                      <TableHead>Decision</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((interview) => (
                      <TableRow key={interview.id}>
                        <TableCell>
                          <p className="font-medium">{interview.candidate?.name || "—"}</p>
                          <p className="text-xs text-muted-foreground">
                            Round {interview.round} · {interview.interviewTypeLabel}
                            {interview.mandate
                              ? ` · ${interview.mandate.mandateNumber}`
                              : ""}
                          </p>
                        </TableCell>
                        <TableCell>
                          <p>{formatWhen(interview.scheduledAt)}</p>
                          <p className="text-xs text-muted-foreground">{interview.duration} min</p>
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={interview.statusLabel}
                            tone={interviewStatusTone(interview.status)}
                          />
                        </TableCell>
                        <TableCell>
                          {interview.feedbackDeadlineStatus === "OVERDUE" ? (
                            <StatusBadge label={`Overdue · ${interview.nextActionDeadline}`} tone="danger" />
                          ) : interview.feedbackDeadlineStatus === "DUE_TODAY" ? (
                            <StatusBadge label="Due today" tone="warning" />
                          ) : interview.feedbackDeadlineStatus === "UPCOMING" ? (
                            <span className="text-sm text-muted-foreground">{interview.nextActionDeadline}</span>
                          ) : (
                            <span className="text-sm text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {interview.decision ? (
                            <StatusBadge
                              label={interview.decisionLabel}
                              tone={interviewDecisionTone(interview.decision)}
                            />
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={<Link href={interviewEditPath(interview.id)} />}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setPendingDelete(interview)}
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
        title="Delete this interview?"
        description="This interview record will be removed."
        confirmLabel="Delete"
        tone="danger"
        confirming={working}
        onConfirm={confirmDelete}
      />
    </PageContainer>
  )
}

"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { Bot, Settings } from "lucide-react"

import { Can } from "@hr/components/auth/can"
import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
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
  AI_INTERVIEW_RESULTS,
  AI_INTERVIEW_RESULT_LABELS,
  AI_INTERVIEW_STATUSES,
  AI_INTERVIEW_STATUS_LABELS,
  aiInterviewResultTone,
  aiInterviewStatusTone,
  type AiInterviewResult,
  type AiInterviewStatus,
} from "@hr/constants/ai-interviews"
import { PERMISSIONS } from "@hr/constants/permissions"
import { aiInterviewPath } from "@hr/constants/paths"
import { NativeSelect } from "@hr/features/organization/native-select"
import { ListFilters, useListParams } from "@hr/features/organization/list-filters"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { AiInterviewConfigDialog } from "@hr/features/ai-interviews/ai-interview-config-dialog"
import { getErrorMessage } from "@hr/services/http"
import { aiInterviewKeys, listAiInterviews } from "@hr/services/ai-interviews"

function formatWhen(iso: string) {
  if (!iso) return "—"
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date)
}

export function AiInterviewList() {
  const { searchParams, replaceParams, setPage } = useListParams()
  const [configOpen, setConfigOpen] = useState(false)

  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)
  const search = searchParams.get("q") || undefined
  const status = (searchParams.get("status") || undefined) as AiInterviewStatus | undefined
  const result = (searchParams.get("result") || undefined) as AiInterviewResult | undefined

  const queryInput = useMemo(
    () => ({
      search,
      status: AI_INTERVIEW_STATUSES.includes(status as AiInterviewStatus) ? status : undefined,
      result: AI_INTERVIEW_RESULTS.includes(result as AiInterviewResult) ? result : undefined,
      page,
      limit: 20,
    }),
    [search, status, result, page]
  )

  const query = useQuery({
    queryKey: aiInterviewKeys.list(queryInput),
    queryFn: () => listAiInterviews(queryInput),
  })

  const items = query.data?.items ?? []
  const hasFilters = Boolean(search || queryInput.status || queryInput.result)

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Recruitment consultancy"
        title="AI Interviews"
        description="Automated AI-powered candidate assessments with resume analysis and personalized questions."
        actions={
          <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
            <Button variant="outline" onClick={() => setConfigOpen(true)}>
              <Settings className="size-4" />
              Settings
            </Button>
          </Can>
        }
      />

      <div className="space-y-4">
        <ListFilters
          searchPlaceholder="Search by candidate name or email"
          extra={
            <>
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
                {AI_INTERVIEW_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {AI_INTERVIEW_STATUS_LABELS[value]}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                value={queryInput.result ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("result")
                    else params.set("result", event.target.value)
                  })
                }}
              >
                <option value="all">All results</option>
                {AI_INTERVIEW_RESULTS.map((value) => (
                  <option key={value} value={value}>
                    {AI_INTERVIEW_RESULT_LABELS[value]}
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
            message={getErrorMessage(query.error, "Unable to load AI interviews")}
            onRetry={() => query.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Bot}
            title={hasFilters ? "No AI interviews match" : "No AI interviews yet"}
            description={
              hasFilters
                ? "Try a different filter."
                : "AI interviews are created automatically when candidates apply for jobs."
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
                      <TableHead>Job role</TableHead>
                      <TableHead>Match score</TableHead>
                      <TableHead>Interview</TableHead>
                      <TableHead>Score</TableHead>
                      <TableHead>Result</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div className="font-medium">{item.candidate?.name ?? "—"}</div>
                          <div className="text-muted-foreground text-xs">{item.candidate?.email}</div>
                        </TableCell>
                        <TableCell>{item.jobTitle || "—"}</TableCell>
                        <TableCell>
                          {item.resumeAnalysis?.jobMatchScore != null
                            ? `${item.resumeAnalysis.jobMatchScore}%`
                            : "—"}
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            tone={aiInterviewStatusTone(item.status)}
                            label={item.statusLabel}
                          />
                        </TableCell>
                        <TableCell>
                          {item.finalScore != null ? `${item.finalScore}%` : "—"}
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            tone={aiInterviewResultTone(item.result)}
                            label={item.resultLabel}
                          />
                        </TableCell>
                        <TableCell>{formatWhen(item.createdAt)}</TableCell>
                        <TableCell className="text-right">
                          <Button nativeButton={false} variant="ghost" size="sm" render={<Link href={aiInterviewPath(item.id)} />}>
                            View
                          </Button>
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

      <AiInterviewConfigDialog open={configOpen} onOpenChange={setConfigOpen} />
    </PageContainer>
  )
}

"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Inbox } from "lucide-react"
import { toast } from "sonner"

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
  JOB_APPLICATION_STATUS_LABELS,
  JOB_APPLICATION_STATUSES,
  jobApplicationStatusTone,
} from "@hr/constants/job-applications"
import { PERMISSIONS } from "@hr/constants/permissions"
import { candidateEditPath } from "@hr/constants/paths"
import { NativeSelect } from "@hr/features/organization/native-select"
import { ListFilters, useListParams } from "@hr/features/organization/list-filters"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { getErrorMessage } from "@hr/services/http"
import { createAiInterviewForApplication } from "@hr/services/ai-interviews"
import {
  jobApplicationKeys,
  listJobApplications,
  updateJobApplication,
} from "@hr/services/job-applications"
import { listMandates, mandateKeys } from "@hr/services/mandates"
import type { JobApplication } from "@hr/types/careers"

export function JobApplicationList() {
  const queryClient = useQueryClient()
  const { searchParams, replaceParams, setPage } = useListParams()
  const [workingId, setWorkingId] = useState<string | null>(null)

  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)
  const search = searchParams.get("q") || undefined
  const mandateId = searchParams.get("mandateId") || undefined
  const status = (searchParams.get("status") || undefined) as JobApplication["status"] | undefined

  const queryInput = useMemo(
    () => ({
      search,
      mandateId,
      status: JOB_APPLICATION_STATUSES.includes(status as JobApplication["status"])
        ? status
        : undefined,
      page,
      limit: 10,
    }),
    [mandateId, page, search, status]
  )

  const query = useQuery({
    queryKey: jobApplicationKeys.list(queryInput),
    queryFn: () => listJobApplications(queryInput),
  })

  const mandatesQuery = useQuery({
    queryKey: mandateKeys.list({ limit: 50 }),
    queryFn: () => listMandates({ limit: 50 }),
  })

  const items = query.data?.items ?? []
  const hasFilters = Boolean(search || mandateId || status)

  async function createAiInterview(item: JobApplication) {
    setWorkingId(item.id)
    try {
      const interview = await createAiInterviewForApplication(item.id)
      await queryClient.invalidateQueries({ queryKey: jobApplicationKeys.all })
      if (interview.interviewLink) {
        await navigator.clipboard.writeText(interview.interviewLink)
        toast.success("AI interview created. Link copied to clipboard.")
      } else {
        toast.success("AI interview created")
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to create AI interview"))
    } finally {
      setWorkingId(null)
    }
  }

  async function changeStatus(
    item: JobApplication,
    next: JobApplication["status"],
    convertToWorkflow?: boolean
  ) {
    setWorkingId(item.id)
    try {
      await updateJobApplication(item.id, { status: next, convertToWorkflow })
      await queryClient.invalidateQueries({ queryKey: jobApplicationKeys.all })
      toast.success(convertToWorkflow ? "Moved into the recruitment workflow" : "Application updated")
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to update this application"))
    } finally {
      setWorkingId(null)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Recruitment"
        title="Career page applications"
        description="Applications submitted from /careers. Move people into screening or the consultancy workflow."
      />

      <div className="space-y-4">
        <ListFilters
          searchPlaceholder="Search name, email, phone, or application number"
          extra={
            <>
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
                <option value="all">All jobs</option>
                {(mandatesQuery.data?.items ?? []).map((mandate) => (
                  <option key={mandate.id} value={mandate.id}>
                    {mandate.position}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                value={status ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("status")
                    else params.set("status", event.target.value)
                  })
                }}
              >
                <option value="all">All statuses</option>
                {JOB_APPLICATION_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {JOB_APPLICATION_STATUS_LABELS[value]}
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
            message={getErrorMessage(query.error, "Unable to load applications")}
            onRetry={() => query.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title={hasFilters ? "No applications match" : "No career applications yet"}
            description={
              hasFilters
                ? "Try a different search or clear the filters."
                : "When a candidate applies from the public career page, they appear here."
            }
          />
        ) : (
          <>
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Application</TableHead>
                      <TableHead>Candidate</TableHead>
                      <TableHead>Job</TableHead>
                      <TableHead>Applied</TableHead>
                      <TableHead>Source</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.applicationNumber}</TableCell>
                        <TableCell>
                          <p>{item.candidate?.name || "—"}</p>
                          <p className="text-xs text-muted-foreground">
                            {[item.candidate?.email, item.candidate?.phone].filter(Boolean).join(" · ")}
                          </p>
                        </TableCell>
                        <TableCell>{item.mandate?.position || "—"}</TableCell>
                        <TableCell>{item.appliedLabel || "—"}</TableCell>
                        <TableCell>{item.source.replaceAll("_", " ")}</TableCell>
                        <TableCell>
                          <StatusBadge
                            label={item.statusLabel}
                            tone={jobApplicationStatusTone(item.status)}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            {item.candidateId ? (
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={<Link href={candidateEditPath(item.candidateId)} />}
                              >
                                View
                              </Button>
                            ) : null}
                            <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                              <Button
                                variant="ghost"
                                size="sm"
                                disabled={workingId === item.id}
                                onClick={() => void createAiInterview(item)}
                              >
                                AI interview
                              </Button>
                              {item.status === "APPLIED" ? (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  disabled={workingId === item.id}
                                  onClick={() => void changeStatus(item, "UNDER_REVIEW")}
                                >
                                  Move to screening
                                </Button>
                              ) : null}
                              {item.status !== "REJECTED" && item.status !== "WITHDRAWN" ? (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  disabled={workingId === item.id}
                                  onClick={() => void changeStatus(item, "REJECTED")}
                                >
                                  Reject
                                </Button>
                              ) : null}
                              <Button
                                variant="ghost"
                                size="sm"
                                disabled={workingId === item.id}
                                onClick={() => void changeStatus(item, "UNDER_REVIEW", true)}
                              >
                                Convert to workflow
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
    </PageContainer>
  )
}

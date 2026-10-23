"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Contact, Plus } from "lucide-react"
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
  CANDIDATE_SOURCE_LABELS,
  CANDIDATE_SOURCES,
  CANDIDATE_STATUS_LABELS,
  CANDIDATE_STATUSES,
  candidateStatusTone,
  type CandidateSource,
  type CandidateStatus,
} from "@hr/constants/candidates"
import { PERMISSIONS } from "@hr/constants/permissions"
import { candidateEditPath, paths } from "@hr/constants/paths"
import { NativeSelect } from "@hr/features/organization/native-select"
import { ListFilters, useListParams } from "@hr/features/organization/list-filters"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import {
  candidateKeys,
  deleteConsultancyCandidate,
  listConsultancyCandidates,
} from "@hr/services/candidates"
import { getErrorMessage } from "@hr/services/http"
import type { ConsultancyCandidate } from "@hr/types/candidates"

export function CandidateList() {
  const queryClient = useQueryClient()
  const { searchParams, replaceParams, setPage } = useListParams()
  const [pendingDelete, setPendingDelete] = useState<ConsultancyCandidate | null>(null)
  const [deleting, setDeleting] = useState(false)

  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)
  const search = searchParams.get("q") ?? undefined
  const status = (searchParams.get("status") || undefined) as CandidateStatus | undefined
  const source = (searchParams.get("source") || undefined) as CandidateSource | undefined

  const queryInput = useMemo(
    () => ({ search, status, source, page, limit: 10 }),
    [page, search, source, status]
  )

  const query = useQuery({
    queryKey: candidateKeys.list(queryInput),
    queryFn: () => listConsultancyCandidates(queryInput),
  })

  const items = query.data?.items ?? []
  const hasFilters = Boolean(search || status || source)

  async function confirmDelete() {
    if (!pendingDelete) {
      return
    }

    setDeleting(true)
    try {
      await deleteConsultancyCandidate(pendingDelete.id)
      await queryClient.invalidateQueries({ queryKey: candidateKeys.all })
      toast.success("Candidate deleted")
      setPendingDelete(null)
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete this candidate"))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Recruitment consultancy"
        title="Candidates"
        description="Own the talent pool. Duplicate email and phone numbers are blocked in this organization."
        actions={
          <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
            <Button nativeButton={false} render={<Link href={paths.candidateNew} />}>
              <Plus />
              Add candidate
            </Button>
          </Can>
        }
      />

      <div className="space-y-4">
        <ListFilters
          searchPlaceholder="Search name, email, phone, or number"
          extra={
            <>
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
                {CANDIDATE_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {CANDIDATE_STATUS_LABELS[value]}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                value={source ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("source")
                    else params.set("source", event.target.value)
                  })
                }}
              >
                <option value="all">All sources</option>
                {CANDIDATE_SOURCES.map((value) => (
                  <option key={value} value={value}>
                    {CANDIDATE_SOURCE_LABELS[value]}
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
            message={getErrorMessage(query.error, "Unable to load candidates")}
            onRetry={() => query.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Contact}
            title={hasFilters ? "No candidates match" : "No candidates yet"}
            description={
              hasFilters
                ? "Try a different search or clear the filters."
                : "Add the first profile to the consultancy talent pool."
            }
            action={
              hasFilters ? null : (
                <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                  <Button nativeButton={false} render={<Link href={paths.candidateNew} />}>
                    Add candidate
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
                      <TableHead>Current role</TableHead>
                      <TableHead>Source</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((candidate) => (
                      <TableRow key={candidate.id}>
                        <TableCell>
                          <p className="font-medium">{candidate.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {candidate.candidateNumber}
                            {candidate.email ? ` · ${candidate.email}` : ""}
                            {candidate.phone ? ` · ${candidate.phone}` : ""}
                          </p>
                        </TableCell>
                        <TableCell>
                          {candidate.currentDesignation || candidate.currentCompany
                            ? [candidate.currentDesignation, candidate.currentCompany]
                                .filter(Boolean)
                                .join(" · ")
                            : "—"}
                        </TableCell>
                        <TableCell>{candidate.sourceLabel}</TableCell>
                        <TableCell>
                          <StatusBadge
                            label={candidate.statusLabel}
                            tone={candidateStatusTone(candidate.status)}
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
                                  <Link href={`${paths.consents}?candidateId=${candidate.id}`} />
                                }
                              >
                                Consent
                              </Button>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={
                                  <Link
                                    href={`${paths.evaluations}?candidateId=${candidate.id}`}
                                  />
                                }
                              >
                                Evaluate
                              </Button>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={
                                  <Link
                                    href={`${paths.submissions}?candidateId=${candidate.id}`}
                                  />
                                }
                              >
                                Submit
                              </Button>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={<Link href={candidateEditPath(candidate.id)} />}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setPendingDelete(candidate)}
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
          if (!open && !deleting) {
            setPendingDelete(null)
          }
        }}
        title="Delete this candidate?"
        description={
          pendingDelete
            ? `${pendingDelete.name} will be removed from the talent pool.`
            : "This candidate will be removed."
        }
        confirmLabel="Delete"
        tone="danger"
        confirming={deleting}
        onConfirm={confirmDelete}
      />
    </PageContainer>
  )
}

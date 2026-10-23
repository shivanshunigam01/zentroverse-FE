"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Gauge, Plus } from "lucide-react"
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
  EVALUATION_RECOMMENDATION_LABELS,
  EVALUATION_RECOMMENDATIONS,
  evaluationRecommendationTone,
  type EvaluationRecommendation,
} from "@hr/constants/evaluations"
import { PERMISSIONS } from "@hr/constants/permissions"
import { evaluationEditPath, paths } from "@hr/constants/paths"
import { NativeSelect } from "@hr/features/organization/native-select"
import { ListFilters, useListParams } from "@hr/features/organization/list-filters"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { candidateKeys, listConsultancyCandidates } from "@hr/services/candidates"
import {
  deleteEvaluation,
  evaluationKeys,
  listEvaluations,
} from "@hr/services/evaluations"
import { getErrorMessage } from "@hr/services/http"
import { listMandates, mandateKeys } from "@hr/services/mandates"
import type { CandidateEvaluation } from "@hr/types/evaluations"

export function EvaluationList() {
  const queryClient = useQueryClient()
  const { searchParams, replaceParams, setPage } = useListParams()
  const [pendingDelete, setPendingDelete] = useState<CandidateEvaluation | null>(null)
  const [working, setWorking] = useState(false)

  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)
  const search = searchParams.get("q") || undefined
  const candidateId = searchParams.get("candidateId") || undefined
  const mandateId = searchParams.get("mandateId") || undefined
  const recommendation = (searchParams.get("recommendation") || undefined) as
    | EvaluationRecommendation
    | undefined

  const queryInput = useMemo(
    () => ({
      search,
      candidateId,
      mandateId,
      recommendation: EVALUATION_RECOMMENDATIONS.includes(recommendation as EvaluationRecommendation)
        ? recommendation
        : undefined,
      page,
      limit: 10,
    }),
    [candidateId, mandateId, page, recommendation, search]
  )

  const query = useQuery({
    queryKey: evaluationKeys.list(queryInput),
    queryFn: () => listEvaluations(queryInput),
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
  const hasFilters = Boolean(search || candidateId || mandateId || queryInput.recommendation)
  const newParams = new URLSearchParams()
  if (candidateId) newParams.set("candidateId", candidateId)
  if (mandateId) newParams.set("mandateId", mandateId)
  const serialized = newParams.toString()
  const newHref = serialized ? `${paths.evaluationNew}?${serialized}` : paths.evaluationNew

  async function confirmDelete() {
    if (!pendingDelete) return
    setWorking(true)
    try {
      await deleteEvaluation(pendingDelete.id)
      await queryClient.invalidateQueries({ queryKey: evaluationKeys.all })
      toast.success("Evaluation deleted")
      setPendingDelete(null)
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete this evaluation"))
    } finally {
      setWorking(false)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Recruitment consultancy"
        title="Candidate evaluation"
        description="Score candidates against a mandate and record a recommendation."
        actions={
          <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
            <Button nativeButton={false} render={<Link href={newHref} />}>
              <Plus />
              Evaluate
            </Button>
          </Can>
        }
      />

      <div className="space-y-4">
        <ListFilters
          searchPlaceholder="Filter by candidate, mandate, or recommendation"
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
                value={queryInput.recommendation ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("recommendation")
                    else params.set("recommendation", event.target.value)
                  })
                }}
              >
                <option value="all">All recommendations</option>
                {EVALUATION_RECOMMENDATIONS.map((value) => (
                  <option key={value} value={value}>
                    {EVALUATION_RECOMMENDATION_LABELS[value]}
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
            message={getErrorMessage(query.error, "Unable to load evaluations")}
            onRetry={() => query.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Gauge}
            title={hasFilters ? "No evaluations match" : "No evaluations yet"}
            description={
              hasFilters
                ? "Try a different filter."
                : "Score a candidate against a mandate before submission."
            }
            action={
              hasFilters ? null : (
                <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                  <Button nativeButton={false} render={<Link href={newHref} />}>
                    Evaluate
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
                      <TableHead>Mandate</TableHead>
                      <TableHead>Score</TableHead>
                      <TableHead>Recommendation</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((evaluation) => (
                      <TableRow key={evaluation.id}>
                        <TableCell>
                          <p className="font-medium">{evaluation.candidate?.name || "—"}</p>
                          <p className="text-xs text-muted-foreground">
                            {evaluation.recruiter?.name || "—"}
                            {evaluation.evaluatedAt ? ` · ${evaluation.evaluatedAt}` : ""}
                          </p>
                        </TableCell>
                        <TableCell>
                          {evaluation.mandate
                            ? `${evaluation.mandate.mandateNumber} · ${evaluation.mandate.position}`
                            : "—"}
                        </TableCell>
                        <TableCell>
                          {evaluation.totalScore.toFixed(1)} /{" "}
                          {evaluation.scoringVersion === "LEGACY_6" ? "10" : "100"}
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={evaluation.recommendationLabel}
                            tone={evaluationRecommendationTone(evaluation.recommendation)}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={<Link href={evaluationEditPath(evaluation.id)} />}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setPendingDelete(evaluation)}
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
        title="Delete this evaluation?"
        description="This evaluation record will be removed."
        confirmLabel="Delete"
        tone="danger"
        confirming={working}
        onConfirm={confirmDelete}
      />
    </PageContainer>
  )
}

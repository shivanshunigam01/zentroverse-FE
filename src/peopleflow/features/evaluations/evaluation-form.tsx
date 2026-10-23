"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { AlertCircle } from "lucide-react"
import { toast } from "sonner"

import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { LoadingState } from "@hr/components/shared/loading-state"
import { Alert, AlertDescription } from "@hr/components/ui/alert"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent } from "@hr/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import { Spinner } from "@hr/components/ui/spinner"
import { Textarea } from "@hr/components/ui/textarea"
import {
  calculateScorecardTotal,
  calculateTotalScore,
  emptyScorecard,
  EVALUATION_RECOMMENDATION_LABELS,
  EVALUATION_RECOMMENDATIONS,
  EVALUATION_SCORE_FIELDS,
  EVALUATION_SCORE_LABELS,
  EVALUATION_SCORE_MAX,
  EVALUATION_SCORE_MIN,
  EVALUATION_SCORECARD_FIELDS,
  EVALUATION_SCORECARD_LABELS,
  EVALUATION_SCORECARD_MAX,
  EVALUATION_TOTAL_MAX,
} from "@hr/constants/evaluations"
import { paths } from "@hr/constants/paths"
import { evaluationFormSchema, type EvaluationFormValues } from "@hr/features/evaluations/schemas"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { useAppForm } from "@hr/lib/form"
import { candidateKeys, listConsultancyCandidates } from "@hr/services/candidates"
import {
  createEvaluation,
  evaluationKeys,
  getEvaluation,
  updateEvaluation,
  type EvaluationPayload,
} from "@hr/services/evaluations"
import { getErrorMessage } from "@hr/services/http"
import { listMandates, mandateKeys } from "@hr/services/mandates"
import { listMembers, organizationKeys } from "@hr/services/organization"
import { useAuthStore } from "@hr/store/auth-store"

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

function compact(value?: string) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

function linesToList(value?: string) {
  if (!value) return []
  return value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

function listToLines(value: string[]) {
  return value.join("\n")
}

const defaultScores = {
  roleFit: 5,
  experienceFit: 5,
  communication: 5,
  industryExperience: 5,
  compensationFit: 5,
  joiningProbability: 5,
}

const NEW_RECOMMENDATIONS = ["STRONG_RECOMMEND", "RECOMMEND", "HOLD", "REJECT"] as const

export function EvaluationForm({ evaluationId }: { evaluationId?: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const isEdit = Boolean(evaluationId)
  const [formError, setFormError] = useState<string | null>(null)
  const currentUserId = useAuthStore((state) => state.user?.id ?? "")

  const evaluationQuery = useQuery({
    queryKey: evaluationKeys.detail(evaluationId ?? ""),
    queryFn: () => getEvaluation(evaluationId!),
    enabled: isEdit,
  })

  const candidatesQuery = useQuery({
    queryKey: candidateKeys.list({ limit: 50 }),
    queryFn: () => listConsultancyCandidates({ limit: 50 }),
  })

  const mandatesQuery = useQuery({
    queryKey: mandateKeys.list({ limit: 50 }),
    queryFn: () => listMandates({ limit: 50 }),
  })

  const membersQuery = useQuery({
    queryKey: organizationKeys.members,
    queryFn: listMembers,
  })

  const form = useAppForm(evaluationFormSchema, {
    defaultValues: {
      candidateId: searchParams.get("candidateId") ?? "",
      mandateId: searchParams.get("mandateId") ?? "",
      recruiterId: currentUserId,
      scoringVersion: "POINT_100",
      scores: defaultScores,
      scorecard: emptyScorecard(),
      recommendation: "HOLD",
      strengths: "",
      concerns: "",
      remarks: "",
      evaluatedAt: todayKey(),
    },
  })

  useEffect(() => {
    if (!form.getValues("recruiterId") && currentUserId) {
      form.setValue("recruiterId", currentUserId)
    }
  }, [currentUserId, form])

  useEffect(() => {
    if (!evaluationQuery.data) return
    const evaluation = evaluationQuery.data
    form.reset({
      candidateId: evaluation.candidateId,
      mandateId: evaluation.mandateId,
      recruiterId: evaluation.recruiterId,
      scoringVersion: evaluation.scoringVersion ?? "POINT_100",
      scores: evaluation.scores ?? defaultScores,
      scorecard: evaluation.scorecard ?? emptyScorecard(),
      recommendation: evaluation.recommendation,
      strengths: listToLines(evaluation.strengths),
      concerns: listToLines(evaluation.concerns),
      remarks: evaluation.remarks,
      evaluatedAt: evaluation.evaluatedAt,
    })
  }, [evaluationQuery.data, form])

  const scoringVersion = form.watch("scoringVersion")
  const watchedScores = form.watch("scores")
  const watchedScorecard = form.watch("scorecard")
  const liveTotal =
    scoringVersion === "LEGACY_6"
      ? calculateTotalScore(watchedScores)
      : calculateScorecardTotal(watchedScorecard)

  async function onSubmit(values: EvaluationFormValues) {
    setFormError(null)
    const body: EvaluationPayload = {
      candidateId: values.candidateId,
      mandateId: values.mandateId,
      recruiterId: compact(values.recruiterId),
      scoringVersion: values.scoringVersion,
      scores: values.scoringVersion === "LEGACY_6" ? values.scores : undefined,
      scorecard: values.scoringVersion === "POINT_100" ? values.scorecard : undefined,
      recommendation: values.recommendation,
      strengths: linesToList(values.strengths),
      concerns: linesToList(values.concerns),
      remarks: compact(values.remarks) ?? "",
      evaluatedAt: compact(values.evaluatedAt),
    }

    try {
      if (isEdit && evaluationId) {
        await updateEvaluation(evaluationId, body)
        toast.success("Evaluation updated")
      } else {
        await createEvaluation(body)
        toast.success("Evaluation recorded")
      }
      await queryClient.invalidateQueries({ queryKey: evaluationKeys.all })
      router.push(paths.evaluations)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to save this evaluation"))
    }
  }

  if (isEdit && evaluationQuery.isLoading) {
    return (
      <PageContainer>
        <PageHeader title="Edit evaluation" description="Update this candidate evaluation." />
        <LoadingState label="Loading evaluation" />
      </PageContainer>
    )
  }

  if (isEdit && evaluationQuery.isError) {
    return (
      <PageContainer>
        <PageHeader title="Edit evaluation" description="Update this candidate evaluation." />
        <QueryErrorState
          message={getErrorMessage(evaluationQuery.error, "Unable to load this evaluation")}
          onRetry={() => evaluationQuery.refetch()}
        />
      </PageContainer>
    )
  }

  const submitting = form.formState.isSubmitting
  const errors = form.formState.errors
  const recommendationOptions =
    scoringVersion === "LEGACY_6" ? EVALUATION_RECOMMENDATIONS : NEW_RECOMMENDATIONS

  return (
    <PageContainer width="narrow">
      <PageHeader
        eyebrow="Recruitment consultancy"
        title={isEdit ? "Edit evaluation" : "Evaluate candidate"}
        description="Use the 100-point scorecard. Legacy 1–10 scores remain available for historical records."
      />

      <Card>
        <CardContent className="pt-6">
          <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit as never)} noValidate>
            {formError ? (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}

            <FieldGroup>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!errors.candidateId || undefined}>
                  <FieldLabel htmlFor="candidateId" required>
                    Candidate
                  </FieldLabel>
                  <NativeSelect
                    id="candidateId"
                    className="w-full min-w-0"
                    {...form.register("candidateId")}
                  >
                    <option value="">Select a candidate</option>
                    {(candidatesQuery.data?.items ?? []).map((candidate) => (
                      <option key={candidate.id} value={candidate.id}>
                        {candidate.name} · {candidate.candidateNumber || candidate.email}
                      </option>
                    ))}
                  </NativeSelect>
                  <FieldError errors={[errors.candidateId]} />
                </Field>
                <Field data-invalid={!!errors.mandateId || undefined}>
                  <FieldLabel htmlFor="mandateId" required>
                    Mandate
                  </FieldLabel>
                  <NativeSelect
                    id="mandateId"
                    className="w-full min-w-0"
                    {...form.register("mandateId")}
                  >
                    <option value="">Select a mandate</option>
                    {(mandatesQuery.data?.items ?? []).map((mandate) => (
                      <option key={mandate.id} value={mandate.id}>
                        {mandate.mandateNumber} · {mandate.position}
                      </option>
                    ))}
                  </NativeSelect>
                  <FieldError errors={[errors.mandateId]} />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="recruiterId">Recruiter</FieldLabel>
                  <NativeSelect
                    id="recruiterId"
                    className="w-full min-w-0"
                    {...form.register("recruiterId")}
                  >
                    <option value="">Select a recruiter</option>
                    {(membersQuery.data ?? []).map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field>
                  <FieldLabel htmlFor="evaluatedAt">Evaluated on</FieldLabel>
                  <Input id="evaluatedAt" type="date" {...form.register("evaluatedAt")} />
                </Field>
              </div>

              {scoringVersion === "LEGACY_6" ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {EVALUATION_SCORE_FIELDS.map((field) => (
                    <Field key={field} data-invalid={!!errors.scores?.[field] || undefined}>
                      <FieldLabel htmlFor={field}>{EVALUATION_SCORE_LABELS[field]}</FieldLabel>
                      <Input
                        id={field}
                        type="number"
                        min={EVALUATION_SCORE_MIN}
                        max={EVALUATION_SCORE_MAX}
                        step={1}
                        {...form.register(`scores.${field}`, { valueAsNumber: true })}
                      />
                      <FieldError errors={[errors.scores?.[field]]} />
                    </Field>
                  ))}
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {EVALUATION_SCORECARD_FIELDS.map((field) => (
                    <Field key={field} data-invalid={!!errors.scorecard?.[field] || undefined}>
                      <FieldLabel htmlFor={`scorecard-${field}`}>
                        {EVALUATION_SCORECARD_LABELS[field]} (max {EVALUATION_SCORECARD_MAX[field]})
                      </FieldLabel>
                      <Input
                        id={`scorecard-${field}`}
                        type="number"
                        min={0}
                        max={EVALUATION_SCORECARD_MAX[field]}
                        step={1}
                        {...form.register(`scorecard.${field}`, { valueAsNumber: true })}
                      />
                      <FieldError errors={[errors.scorecard?.[field]]} />
                    </Field>
                  ))}
                </div>
              )}

              <p className="text-sm text-muted-foreground">
                Total score:{" "}
                <span className="font-medium text-foreground">
                  {liveTotal.toFixed(1)} /{" "}
                  {scoringVersion === "LEGACY_6" ? EVALUATION_SCORE_MAX : EVALUATION_TOTAL_MAX}
                </span>
                {scoringVersion === "LEGACY_6" ? (
                  <span className="ml-2 text-xs">(legacy average)</span>
                ) : null}
              </p>

              <Field data-invalid={!!errors.recommendation || undefined}>
                <FieldLabel htmlFor="recommendation">Recommendation</FieldLabel>
                <NativeSelect
                  id="recommendation"
                  className="w-full min-w-0"
                  {...form.register("recommendation")}
                >
                  {recommendationOptions.map((value) => (
                    <option key={value} value={value}>
                      {EVALUATION_RECOMMENDATION_LABELS[value]}
                    </option>
                  ))}
                </NativeSelect>
                <FieldError errors={[errors.recommendation]} />
              </Field>

              <Field>
                <FieldLabel htmlFor="strengths">Strengths</FieldLabel>
                <Textarea
                  id="strengths"
                  rows={3}
                  placeholder="One per line"
                  {...form.register("strengths")}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="concerns">Concerns</FieldLabel>
                <Textarea
                  id="concerns"
                  rows={3}
                  placeholder="One per line"
                  {...form.register("concerns")}
                />
              </Field>
              <Field data-invalid={!!errors.remarks || undefined}>
                <FieldLabel htmlFor="remarks">Remarks</FieldLabel>
                <Textarea id="remarks" rows={4} placeholder="Add remarks" {...form.register("remarks")} />
                <FieldError errors={[errors.remarks]} />
              </Field>
            </FieldGroup>

            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                nativeButton={false}
                render={<Link href={paths.evaluations} />}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? <Spinner data-icon="inline-start" /> : null}
                {submitting ? "Saving" : isEdit ? "Save changes" : "Record evaluation"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  )
}

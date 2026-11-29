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
import { Checkbox } from "@hr/components/ui/checkbox"
import { Field, FieldError, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import { Spinner } from "@hr/components/ui/spinner"
import { Textarea } from "@hr/components/ui/textarea"
import {
  INTERVIEW_DECISION_LABELS,
  INTERVIEW_DECISIONS,
  INTERVIEW_DURATION_DEFAULT,
  INTERVIEW_DURATION_MAX,
  INTERVIEW_DURATION_MIN,
  INTERVIEW_FEEDBACK_FIELDS,
  INTERVIEW_FEEDBACK_LABELS,
  INTERVIEW_SCORE_MAX,
  INTERVIEW_SCORE_MIN,
  INTERVIEW_STATUS_LABELS,
  INTERVIEW_STATUSES,
  INTERVIEW_TYPE_LABELS,
  INTERVIEW_TYPES,
} from "@hr/constants/interviews"
import { paths } from "@hr/constants/paths"
import { interviewFormSchema, type InterviewFormValues } from "@hr/features/interviews/schemas"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { useAppForm } from "@hr/lib/form"
import { getErrorMessage } from "@hr/services/http"
import {
  createInterview,
  getInterview,
  interviewKeys,
  updateInterview,
  type InterviewPayload,
} from "@hr/services/interviews"
import { listMembers, organizationKeys } from "@hr/services/organization"
import { listSubmissions, submissionKeys } from "@hr/services/submissions"

function pad(value: number) {
  return String(value).padStart(2, "0")
}

function toLocalInput(iso?: string) {
  const date = iso ? new Date(iso) : new Date()
  if (Number.isNaN(date.getTime())) return ""
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function fromLocalInput(value?: string) {
  const trimmed = value?.trim()
  if (!trimmed) return undefined
  const date = new Date(trimmed)
  if (Number.isNaN(date.getTime())) return undefined
  return date.toISOString()
}

function compact(value?: string) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

const defaultFeedback = {
  technicalScore: 0,
  communicationScore: 0,
  cultureFitScore: 0,
  leadershipScore: 0,
  compensationFit: 0,
  joiningRisk: 0,
  comments: "",
}

export function InterviewForm({ interviewId }: { interviewId?: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const isEdit = Boolean(interviewId)
  const [formError, setFormError] = useState<string | null>(null)

  const interviewQuery = useQuery({
    queryKey: interviewKeys.detail(interviewId ?? ""),
    queryFn: () => getInterview(interviewId!),
    enabled: isEdit,
  })

  const submissionsQuery = useQuery({
    queryKey: submissionKeys.list({ limit: 50 }),
    queryFn: () => listSubmissions({ limit: 50 }),
  })

  const membersQuery = useQuery({
    queryKey: organizationKeys.members,
    queryFn: listMembers,
  })

  const form = useAppForm(interviewFormSchema, {
    defaultValues: {
      submissionId: searchParams.get("submissionId") ?? "",
      round: 1,
      interviewType: "VIDEO",
      scheduledAt: toLocalInput(),
      duration: INTERVIEW_DURATION_DEFAULT,
      interviewers: [],
      status: "SCHEDULED",
      feedback: defaultFeedback,
      decision: "",
      nextAction: "",
      nextActionDeadline: "",
    },
  })

  useEffect(() => {
    if (!interviewQuery.data) return
    const interview = interviewQuery.data
    form.reset({
      submissionId: interview.submissionId,
      round: interview.round,
      interviewType: interview.interviewType,
      scheduledAt: toLocalInput(interview.scheduledAt),
      duration: interview.duration,
      interviewers: interview.interviewerIds,
      status: interview.status,
      feedback: interview.feedback,
      decision: interview.decision,
      nextAction: interview.nextAction,
      nextActionDeadline: interview.nextActionDeadline,
    })
  }, [form, interviewQuery.data])

  const interviewers = form.watch("interviewers") ?? []

  async function onSubmit(values: InterviewFormValues) {
    setFormError(null)
    const scheduledAt = fromLocalInput(values.scheduledAt)
    if (!scheduledAt) {
      setFormError("Enter a valid date and time")
      return
    }

    const body: InterviewPayload = {
      submissionId: values.submissionId,
      round: values.round,
      interviewType: values.interviewType,
      scheduledAt,
      duration: values.duration,
      interviewers: values.interviewers ?? [],
      status: values.status,
      feedback: values.feedback,
      decision: values.decision as InterviewPayload["decision"],
      nextAction: compact(values.nextAction) ?? "",
      nextActionDeadline: compact(values.nextActionDeadline) ?? "",
    }

    try {
      if (isEdit && interviewId) {
        await updateInterview(interviewId, body)
        toast.success("Interview updated")
      } else {
        await createInterview(body)
        toast.success("Interview scheduled")
      }
      await queryClient.invalidateQueries({ queryKey: interviewKeys.all })
      router.push(paths.interviews)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to save this interview"))
    }
  }

  if (isEdit && interviewQuery.isLoading) {
    return (
      <PageContainer>
        <PageHeader title="Edit interview" description="Update this interview." />
        <LoadingState label="Loading interview" />
      </PageContainer>
    )
  }

  if (isEdit && interviewQuery.isError) {
    return (
      <PageContainer>
        <PageHeader title="Edit interview" description="Update this interview." />
        <QueryErrorState
          message={getErrorMessage(interviewQuery.error, "Unable to load this interview")}
          onRetry={() => interviewQuery.refetch()}
        />
      </PageContainer>
    )
  }

  const submitting = form.formState.isSubmitting
  const errors = form.formState.errors

  return (
    <PageContainer width="narrow">
      <PageHeader
        eyebrow="Recruitment consultancy"
        title={isEdit ? "Edit interview" : "Schedule interview"}
        description="Book a round against a client submission, then record feedback and a decision."
      />

      <Card>
        <CardContent className="pt-6">
          <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)} noValidate>
            {formError ? (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}

            <FieldGroup>
              <Field data-invalid={!!errors.submissionId || undefined}>
                <FieldLabel htmlFor="submissionId" required>
                  Submission
                </FieldLabel>
                <NativeSelect
                  id="submissionId"
                  className="w-full min-w-0"
                  {...form.register("submissionId")}
                >
                  <option value="">Select a submission</option>
                  {(submissionsQuery.data?.items ?? []).map((submission) => (
                    <option key={submission.id} value={submission.id}>
                      {submission.candidate?.name || "Candidate"} ·{" "}
                      {submission.mandate?.mandateNumber || "Mandate"}
                    </option>
                  ))}
                </NativeSelect>
                <FieldError errors={[errors.submissionId]} />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!errors.round || undefined}>
                  <FieldLabel htmlFor="round">Round</FieldLabel>
                  <Input
                    id="round"
                    type="number"
                    min={1}
                    max={20}
                    {...form.register("round", { valueAsNumber: true })}
                  />
                  <FieldError errors={[errors.round]} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="interviewType">Type</FieldLabel>
                  <NativeSelect
                    id="interviewType"
                    className="w-full min-w-0"
                    {...form.register("interviewType")}
                  >
                    {INTERVIEW_TYPES.map((value) => (
                      <option key={value} value={value}>
                        {INTERVIEW_TYPE_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!errors.scheduledAt || undefined}>
                  <FieldLabel htmlFor="scheduledAt" required>
                    Scheduled at
                  </FieldLabel>
                  <Input
                    id="scheduledAt"
                    type="datetime-local"
                    {...form.register("scheduledAt")}
                  />
                  <FieldError errors={[errors.scheduledAt]} />
                </Field>
                <Field data-invalid={!!errors.duration || undefined}>
                  <FieldLabel htmlFor="duration">Duration (minutes)</FieldLabel>
                  <Input
                    id="duration"
                    type="number"
                    min={INTERVIEW_DURATION_MIN}
                    max={INTERVIEW_DURATION_MAX}
                    {...form.register("duration", { valueAsNumber: true })}
                  />
                  <FieldError errors={[errors.duration]} />
                </Field>
              </div>

              <Field>
                <FieldLabel>Interviewers</FieldLabel>
                <div className="grid gap-2 sm:grid-cols-2">
                  {(membersQuery.data ?? []).map((member) => (
                    <label key={member.id} className="flex items-center gap-2 text-sm">
                      <Checkbox
                        checked={interviewers.includes(member.id)}
                        onCheckedChange={(checked) => {
                          const next = checked
                            ? [...interviewers, member.id]
                            : interviewers.filter((id) => id !== member.id)
                          form.setValue("interviewers", next, { shouldValidate: true })
                        }}
                      />
                      {member.name}
                    </label>
                  ))}
                </div>
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="status">Status</FieldLabel>
                  <NativeSelect id="status" className="w-full min-w-0" {...form.register("status")}>
                    {INTERVIEW_STATUSES.map((value) => (
                      <option key={value} value={value}>
                        {INTERVIEW_STATUS_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field>
                  <FieldLabel htmlFor="decision">Decision</FieldLabel>
                  <NativeSelect
                    id="decision"
                    className="w-full min-w-0"
                    {...form.register("decision")}
                  >
                    <option value="">Not decided</option>
                    {INTERVIEW_DECISIONS.map((value) => (
                      <option key={value} value={value}>
                        {INTERVIEW_DECISION_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {INTERVIEW_FEEDBACK_FIELDS.map((field) => (
                  <Field key={field} data-invalid={!!errors.feedback?.[field] || undefined}>
                    <FieldLabel htmlFor={field}>{INTERVIEW_FEEDBACK_LABELS[field]}</FieldLabel>
                    <Input
                      id={field}
                      type="number"
                      min={INTERVIEW_SCORE_MIN}
                      max={INTERVIEW_SCORE_MAX}
                      step={1}
                      {...form.register(`feedback.${field}`, { valueAsNumber: true })}
                    />
                    <FieldError errors={[errors.feedback?.[field]]} />
                  </Field>
                ))}
              </div>

              <Field>
                <FieldLabel htmlFor="comments">Comments</FieldLabel>
                <Textarea id="comments" rows={3} {...form.register("feedback.comments")} />
              </Field>
              <Field>
                <FieldLabel htmlFor="nextAction">Next action</FieldLabel>
                <Input id="nextAction" {...form.register("nextAction")} />
              </Field>
              <Field>
                <FieldLabel htmlFor="nextActionDeadline">Client feedback deadline</FieldLabel>
                <Input id="nextActionDeadline" type="date" {...form.register("nextActionDeadline")} />
                <p className="text-xs text-muted-foreground">
                  Assigned recruiters and interviewers get reminders before the deadline. Overdue feedback is escalated to HR, managers, and admins.
                </p>
              </Field>
            </FieldGroup>

            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                nativeButton={false}
                render={<Link href={paths.interviews} />}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? <Spinner data-icon="inline-start" /> : null}
                {submitting ? "Saving" : isEdit ? "Save changes" : "Schedule interview"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  )
}

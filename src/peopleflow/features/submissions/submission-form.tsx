"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Controller } from "react-hook-form"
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
import { Switch } from "@hr/components/ui/switch"
import { Textarea } from "@hr/components/ui/textarea"
import {
  SUBMISSION_DUPLICATE_STATUS_LABELS,
  SUBMISSION_DUPLICATE_STATUSES,
  SUBMISSION_STATUS_LABELS,
  SUBMISSION_STATUSES,
} from "@hr/constants/submissions"
import { paths } from "@hr/constants/paths"
import { submissionFormSchema, type SubmissionFormValues } from "@hr/features/submissions/schemas"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { useAppForm } from "@hr/lib/form"
import { candidateKeys, listConsultancyCandidates } from "@hr/services/candidates"
import { evaluationKeys, listEvaluations } from "@hr/services/evaluations"
import { getErrorMessage } from "@hr/services/http"
import { listMandates, mandateKeys } from "@hr/services/mandates"
import { listMembers, organizationKeys } from "@hr/services/organization"
import {
  createSubmission,
  getSubmission,
  submissionKeys,
  updateSubmission,
  type SubmissionPayload,
} from "@hr/services/submissions"
import { useAuthStore } from "@hr/store/auth-store"

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

function compact(value?: string) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

export function SubmissionForm({ submissionId }: { submissionId?: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const isEdit = Boolean(submissionId)
  const [formError, setFormError] = useState<string | null>(null)
  const currentUserId = useAuthStore((state) => state.user?.id ?? "")

  const submissionQuery = useQuery({
    queryKey: submissionKeys.detail(submissionId ?? ""),
    queryFn: () => getSubmission(submissionId!),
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

  const form = useAppForm(submissionFormSchema, {
    defaultValues: {
      candidateId: searchParams.get("candidateId") ?? "",
      mandateId: searchParams.get("mandateId") ?? "",
      clientId: "",
      evaluationId: searchParams.get("evaluationId") ?? "",
      submittedBy: currentUserId,
      submittedAt: todayKey(),
      ownershipStartDate: todayKey(),
      ownershipEndDate: "",
      fitReason1: "",
      fitReason2: "",
      fitReason3: "",
      risksGaps: "",
      clientAcknowledgement: false,
      acknowledgementDate: "",
      duplicateStatus: "NOT_CHECKED",
      duplicateEvidence: "",
      status: "SUBMITTED",
      remarks: "",
    },
  })

  const candidateId = form.watch("candidateId")
  const mandateId = form.watch("mandateId")

  const evaluationsQuery = useQuery({
    queryKey: evaluationKeys.list({ candidateId, mandateId, limit: 50 }),
    queryFn: () => listEvaluations({ candidateId, mandateId, limit: 50 }),
    enabled: Boolean(candidateId && mandateId),
  })

  useEffect(() => {
    if (!form.getValues("submittedBy") && currentUserId) {
      form.setValue("submittedBy", currentUserId)
    }
  }, [currentUserId, form])

  useEffect(() => {
    const mandate = (mandatesQuery.data?.items ?? []).find((item) => item.id === mandateId)
    if (mandate?.clientId) {
      form.setValue("clientId", mandate.clientId)
    }
  }, [form, mandateId, mandatesQuery.data?.items])

  useEffect(() => {
    if (!submissionQuery.data) return
    const submission = submissionQuery.data
    form.reset({
      candidateId: submission.candidateId,
      mandateId: submission.mandateId,
      clientId: submission.clientId,
      evaluationId: submission.evaluationId,
      submittedBy: submission.submittedById,
      submittedAt: submission.submittedAt,
      ownershipStartDate: submission.ownershipStartDate,
      ownershipEndDate: submission.ownershipEndDate,
      fitReason1: submission.fitReasons?.[0] ?? "",
      fitReason2: submission.fitReasons?.[1] ?? "",
      fitReason3: submission.fitReasons?.[2] ?? "",
      risksGaps: (submission.risksGaps ?? []).join("\n"),
      clientAcknowledgement: submission.clientAcknowledgement,
      acknowledgementDate: submission.acknowledgementDate,
      duplicateStatus: submission.duplicateStatus,
      duplicateEvidence: submission.duplicateEvidence,
      status: submission.status,
      remarks: submission.remarks,
    })
  }, [form, submissionQuery.data])

  const selectedMandate = (mandatesQuery.data?.items ?? []).find((item) => item.id === mandateId)

  async function onSubmit(values: SubmissionFormValues) {
    setFormError(null)
    const body: SubmissionPayload = {
      candidateId: values.candidateId,
      mandateId: values.mandateId,
      clientId: compact(values.clientId) ?? selectedMandate?.clientId,
      evaluationId: compact(values.evaluationId) ?? null,
      submittedBy: compact(values.submittedBy),
      submittedAt: compact(values.submittedAt),
      ownershipStartDate: compact(values.ownershipStartDate),
      ownershipEndDate: compact(values.ownershipEndDate),
      fitReasons: [values.fitReason1, values.fitReason2, values.fitReason3]
        .map((item) => item?.trim())
        .filter((item): item is string => Boolean(item)),
      risksGaps: (values.risksGaps ?? "")
        .split(/[\n,]/)
        .map((item) => item.trim())
        .filter(Boolean),
      clientAcknowledgement: values.clientAcknowledgement,
      acknowledgementDate: compact(values.acknowledgementDate),
      duplicateStatus: values.duplicateStatus,
      duplicateEvidence: compact(values.duplicateEvidence) ?? "",
      status: values.status,
      remarks: compact(values.remarks) ?? "",
    }

    try {
      if (isEdit && submissionId) {
        await updateSubmission(submissionId, body)
        toast.success("Submission updated")
      } else {
        await createSubmission(body)
        toast.success("Submission recorded")
      }
      await queryClient.invalidateQueries({ queryKey: submissionKeys.all })
      router.push(paths.submissions)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to save this submission"))
    }
  }

  if (isEdit && submissionQuery.isLoading) {
    return (
      <PageContainer>
        <PageHeader title="Edit submission" description="Update this client submission." />
        <LoadingState label="Loading submission" />
      </PageContainer>
    )
  }

  if (isEdit && submissionQuery.isError) {
    return (
      <PageContainer>
        <PageHeader title="Edit submission" description="Update this client submission." />
        <QueryErrorState
          message={getErrorMessage(submissionQuery.error, "Unable to load this submission")}
          onRetry={() => submissionQuery.refetch()}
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
        title={isEdit ? "Edit submission" : "Submit candidate"}
        description="Send a candidate against a mandate. Only one active submission is allowed per candidate and mandate."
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

              <Field>
                <FieldLabel htmlFor="clientId">Client</FieldLabel>
                <Input
                  id="clientId"
                  readOnly
                  value={selectedMandate?.client?.companyName || "Select a mandate"}
                />
                <input type="hidden" {...form.register("clientId")} />
              </Field>

              <Field>
                <FieldLabel htmlFor="evaluationId">Evaluation</FieldLabel>
                <NativeSelect
                  id="evaluationId"
                  className="w-full min-w-0"
                  {...form.register("evaluationId")}
                >
                  <option value="">None</option>
                  {(evaluationsQuery.data?.items ?? []).map((evaluation) => (
                    <option key={evaluation.id} value={evaluation.id}>
                      {evaluation.totalScore.toFixed(1)}
                      {evaluation.scoringVersion === "LEGACY_6" ? " / 10" : " / 100"} ·{" "}
                      {evaluation.recommendationLabel}
                    </option>
                  ))}
                </NativeSelect>
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="submittedBy">Submitted by</FieldLabel>
                  <NativeSelect
                    id="submittedBy"
                    className="w-full min-w-0"
                    {...form.register("submittedBy")}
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
                  <FieldLabel htmlFor="submittedAt">Submitted on</FieldLabel>
                  <Input id="submittedAt" type="date" {...form.register("submittedAt")} />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="ownershipStartDate">Ownership start</FieldLabel>
                  <Input
                    id="ownershipStartDate"
                    type="date"
                    readOnly={isEdit}
                    {...form.register("ownershipStartDate")}
                  />
                </Field>
                <Field data-invalid={!!errors.ownershipEndDate || undefined}>
                  <FieldLabel htmlFor="ownershipEndDate">Ownership end</FieldLabel>
                  <Input
                    id="ownershipEndDate"
                    type="date"
                    readOnly={isEdit}
                    {...form.register("ownershipEndDate")}
                  />
                  <FieldError errors={[errors.ownershipEndDate]} />
                </Field>
              </div>

              {isEdit && submissionQuery.data?.ownershipStatus ? (
                <p className="text-sm text-muted-foreground">
                  Ownership status:{" "}
                  <span className="font-medium text-foreground">
                    {submissionQuery.data.ownershipStatusLabel ||
                      submissionQuery.data.ownershipStatus}
                  </span>
                </p>
              ) : null}

              <div className="grid gap-4">
                <Field data-invalid={!!errors.fitReason1 || undefined}>
                  <FieldLabel htmlFor="fitReason1" required>
                    Fit reason 1
                  </FieldLabel>
                  <Input id="fitReason1" maxLength={240} {...form.register("fitReason1")} />
                  <FieldError errors={[errors.fitReason1]} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="fitReason2">Fit reason 2</FieldLabel>
                  <Input id="fitReason2" maxLength={240} {...form.register("fitReason2")} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="fitReason3">Fit reason 3</FieldLabel>
                  <Input id="fitReason3" maxLength={240} {...form.register("fitReason3")} />
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="risksGaps">Risks / gaps</FieldLabel>
                <Textarea
                  id="risksGaps"
                  rows={3}
                  placeholder="One per line"
                  {...form.register("risksGaps")}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="status">Status</FieldLabel>
                  <NativeSelect
                    id="status"
                    className="w-full min-w-0"
                    {...form.register("status")}
                  >
                    {SUBMISSION_STATUSES.map((value) => (
                      <option key={value} value={value}>
                        {SUBMISSION_STATUS_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field>
                  <FieldLabel htmlFor="duplicateStatus">Duplicate check</FieldLabel>
                  <NativeSelect
                    id="duplicateStatus"
                    className="w-full min-w-0"
                    {...form.register("duplicateStatus")}
                  >
                    {SUBMISSION_DUPLICATE_STATUSES.map((value) => (
                      <option key={value} value={value}>
                        {SUBMISSION_DUPLICATE_STATUS_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
              </div>

              <Field orientation="horizontal">
                <Controller
                  control={form.control}
                  name="clientAcknowledgement"
                  render={({ field }) => (
                    <Switch
                      id="clientAcknowledgement"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
                <FieldLabel htmlFor="clientAcknowledgement">Client acknowledgement</FieldLabel>
              </Field>

              <Field>
                <FieldLabel htmlFor="acknowledgementDate">Acknowledgement date</FieldLabel>
                <Input
                  id="acknowledgementDate"
                  type="date"
                  {...form.register("acknowledgementDate")}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="duplicateEvidence">Duplicate evidence</FieldLabel>
                <Textarea id="duplicateEvidence" rows={3} {...form.register("duplicateEvidence")} />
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
                render={<Link href={paths.submissions} />}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? <Spinner data-icon="inline-start" /> : null}
                {submitting ? "Saving" : isEdit ? "Save changes" : "Record submission"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  )
}

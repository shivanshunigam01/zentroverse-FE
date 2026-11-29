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
import { Checkbox } from "@hr/components/ui/checkbox"
import { Field, FieldError, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import { Spinner } from "@hr/components/ui/spinner"
import { Switch } from "@hr/components/ui/switch"
import { Textarea } from "@hr/components/ui/textarea"
import { useAuthStore } from "@hr/store/auth-store"
import {
  REPLACEMENT_REASON_LABELS,
  REPLACEMENT_REASONS,
  REPLACEMENT_STATUS_LABELS,
  REPLACEMENT_STATUSES,
} from "@hr/constants/replacements"
import { paths } from "@hr/constants/paths"
import {
  REPLACEMENT_EXCLUSION_FIELDS,
  replacementFormSchema,
  type ReplacementFormValues,
} from "@hr/features/replacements/schemas"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { useAppForm } from "@hr/lib/form"
import { getErrorMessage } from "@hr/services/http"
import { candidateKeys, listConsultancyCandidates } from "@hr/services/candidates"
import { joiningKeys, listJoinings } from "@hr/services/joinings"
import {
  createReplacement,
  getReplacement,
  replacementKeys,
  updateReplacement,
  type ReplacementPayload,
} from "@hr/services/replacements"

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

function compact(value?: string) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

export function ReplacementForm({ replacementId }: { replacementId?: string }) {
  const currentRole = useAuthStore((state) => state.user?.role ?? "EMPLOYEE")
  const canOverrideEligibility = currentRole === "SUPER_ADMIN" || currentRole === "HR_ADMIN"
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const isEdit = Boolean(replacementId)
  const [formError, setFormError] = useState<string | null>(null)

  const replacementQuery = useQuery({
    queryKey: replacementKeys.detail(replacementId ?? ""),
    queryFn: () => getReplacement(replacementId!),
    enabled: isEdit,
  })

  const joiningsQuery = useQuery({
    queryKey: joiningKeys.list({ limit: 50 }),
    queryFn: () => listJoinings({ limit: 50 }),
  })

  const candidatesQuery = useQuery({
    queryKey: candidateKeys.list({ limit: 50 }),
    queryFn: () => listConsultancyCandidates({ limit: 50 }),
  })

  const emptyExclusions = {
    salaryDelayed: false,
    roleChanged: false,
    locationChanged: false,
    compensationChanged: false,
    retrenchment: false,
    redundancy: false,
    businessClosure: false,
    restructuring: false,
    unsafeConditions: false,
    clientMisconduct: false,
    otherClientCaused: false,
  }

  const form = useAppForm(replacementFormSchema, {
    defaultValues: {
      joiningId: searchParams.get("joiningId") ?? "",
      replacementReason: "PERFORMANCE",
      replacementRequestedDate: todayKey(),
      status: "REPLACEMENT_REQUESTED",
      replacementCandidateId: "",
      closedAt: "",
      exclusions: emptyExclusions,
      manualOverride: false,
      eligibilityEvidenceUrl: "",
      eligibilityReviewNotes: "",
      remarks: "",
    },
  })

  useEffect(() => {
    if (!replacementQuery.data) return
    const replacement = replacementQuery.data
    form.reset({
      joiningId: replacement.joiningId,
      replacementReason: replacement.replacementReason,
      replacementRequestedDate: replacement.replacementRequestedDate,
      status: replacement.status,
      replacementCandidateId: replacement.replacementCandidateId,
      closedAt: replacement.closedAt,
      exclusions: { ...emptyExclusions, ...(replacement.exclusions ?? {}) },
      manualOverride: Boolean(replacement.manualOverride),
      eligibilityEvidenceUrl: replacement.eligibilityBasis?.evidenceUrl ?? "",
      eligibilityReviewNotes: replacement.eligibilityBasis?.reviewNotes ?? "",
      remarks: replacement.remarks,
    })
  }, [form, replacementQuery.data])

  async function onSubmit(values: ReplacementFormValues) {
    setFormError(null)
    const body: ReplacementPayload = {
      joiningId: values.joiningId,
      replacementReason: values.replacementReason,
      replacementRequestedDate: compact(values.replacementRequestedDate),
      status: values.status,
      replacementCandidateId: compact(values.replacementCandidateId),
      closedAt: compact(values.closedAt),
      exclusions: values.exclusions,
      manualOverride: values.manualOverride,
      eligibilityEvidenceUrl: compact(values.eligibilityEvidenceUrl),
      eligibilityReviewNotes: compact(values.eligibilityReviewNotes),
      remarks: compact(values.remarks) ?? "",
    }

    try {
      if (isEdit && replacementId) {
        await updateReplacement(replacementId, body)
        toast.success("Replacement case updated")
      } else {
        await createReplacement(body)
        toast.success("Replacement case recorded")
      }
      await queryClient.invalidateQueries({ queryKey: replacementKeys.all })
      router.push(paths.replacements)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to save this replacement case"))
    }
  }

  if (isEdit && replacementQuery.isLoading) {
    return (
      <PageContainer>
        <PageHeader title="Edit replacement" description="Update this replacement case." />
        <LoadingState label="Loading replacement" />
      </PageContainer>
    )
  }

  if (isEdit && replacementQuery.isError) {
    return (
      <PageContainer>
        <PageHeader title="Edit replacement" description="Update this replacement case." />
        <QueryErrorState
          message={getErrorMessage(replacementQuery.error, "Unable to load this replacement case")}
          onRetry={() => replacementQuery.refetch()}
        />
      </PageContainer>
    )
  }

  const submitting = form.formState.isSubmitting
  const errors = form.formState.errors
  const joiningId = form.watch("joiningId")
  const status = form.watch("status")
  const originalCandidateId = (joiningsQuery.data?.items ?? []).find((item) => item.id === joiningId)
    ?.candidateId

  return (
    <PageContainer width="narrow">
      <PageHeader
        eyebrow="Recruitment consultancy"
        title={isEdit ? "Edit replacement" : "Open replacement"}
        description="Track a replacement request against a joining. One open case per joining."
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

            {isEdit && replacementQuery.data?.eligibilityResult ? (
              <Alert>
                <AlertDescription>
                  Eligibility:{" "}
                  <strong>
                    {replacementQuery.data.eligibilityResultLabel ||
                      replacementQuery.data.eligibilityResult}
                  </strong>
                  {replacementQuery.data.eligibilityReasons?.length ? (
                    <ul className="mt-2 list-disc pl-5 text-sm">
                      {replacementQuery.data.eligibilityReasons.map((reason) => (
                        <li key={reason}>{reason}</li>
                      ))}
                    </ul>
                  ) : null}
                  {replacementQuery.data.eligibilityBasis ? (
                    <p className="mt-2 text-sm text-muted-foreground">
                      Agreement {replacementQuery.data.eligibilityBasis.agreementNumber || "not verified"} · {replacementQuery.data.eligibilityBasis.replacementPeriodDays ?? "—"} guarantee days · invoice status {replacementQuery.data.eligibilityBasis.invoicePaymentStatus.replaceAll("_", " ").toLowerCase()} · {replacementQuery.data.eligibilityBasis.priorFreeReplacements} prior free replacement(s)
                    </p>
                  ) : null}
                  {replacementQuery.data.eligibilityBasis?.evidenceUrl ? (
                    <a className="mt-2 inline-block text-sm underline" href={replacementQuery.data.eligibilityBasis.evidenceUrl} target="_blank" rel="noopener noreferrer">View eligibility evidence</a>
                  ) : null}
                  {replacementQuery.data.eligibilityBasis?.reviewNotes ? (
                    <p className="mt-2 text-sm">Review notes: {replacementQuery.data.eligibilityBasis.reviewNotes}</p>
                  ) : null}
                </AlertDescription>
              </Alert>
            ) : null}

            <FieldGroup>
              <Field data-invalid={!!errors.joiningId || undefined}>
                <FieldLabel htmlFor="joiningId" required>
                  Joining
                </FieldLabel>
                <NativeSelect
                  id="joiningId"
                  className="w-full min-w-0"
                  {...form.register("joiningId")}
                >
                  <option value="">Select a joining</option>
                  {(joiningsQuery.data?.items ?? []).map((joining) => (
                    <option key={joining.id} value={joining.id}>
                      {joining.candidate?.name || "Candidate"} ·{" "}
                      {joining.client?.companyName || "Client"}
                    </option>
                  ))}
                </NativeSelect>
                <FieldError errors={[errors.joiningId]} />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!errors.replacementReason || undefined}>
                  <FieldLabel htmlFor="replacementReason">Reason</FieldLabel>
                  <NativeSelect
                    id="replacementReason"
                    className="w-full min-w-0"
                    {...form.register("replacementReason")}
                  >
                    {REPLACEMENT_REASONS.map((value) => (
                      <option key={value} value={value}>
                        {REPLACEMENT_REASON_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                  <FieldError errors={[errors.replacementReason]} />
                </Field>
                <Field data-invalid={!!errors.replacementRequestedDate || undefined}>
                  <FieldLabel htmlFor="replacementRequestedDate" required>
                    Requested date
                  </FieldLabel>
                  <Input
                    id="replacementRequestedDate"
                    type="date"
                    {...form.register("replacementRequestedDate")}
                  />
                  <FieldError errors={[errors.replacementRequestedDate]} />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="status">Status</FieldLabel>
                  <NativeSelect id="status" className="w-full min-w-0" {...form.register("status")}>
                    {REPLACEMENT_STATUSES.map((value) => (
                      <option key={value} value={value}>
                        {REPLACEMENT_STATUS_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field data-invalid={!!errors.replacementCandidateId || undefined}>
                  <FieldLabel htmlFor="replacementCandidateId" required={status === "REPLACED"}>
                    Replacement candidate
                  </FieldLabel>
                  <NativeSelect
                    id="replacementCandidateId"
                    className="w-full min-w-0"
                    {...form.register("replacementCandidateId")}
                  >
                    <option value="">None yet</option>
                    {(candidatesQuery.data?.items ?? [])
                      .filter((candidate) => candidate.id !== originalCandidateId)
                      .map((candidate) => (
                        <option key={candidate.id} value={candidate.id}>
                          {candidate.name || `${candidate.firstName} ${candidate.lastName}`.trim()}
                        </option>
                      ))}
                  </NativeSelect>
                  <FieldError errors={[errors.replacementCandidateId]} />
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="closedAt">Closed at</FieldLabel>
                <Input id="closedAt" type="date" {...form.register("closedAt")} />
              </Field>

              <div className="space-y-2">
                <FieldLabel>Exclusion checks</FieldLabel>
                <div className="grid gap-2 sm:grid-cols-2">
                  {REPLACEMENT_EXCLUSION_FIELDS.map(([key, label]) => (
                    <Field key={key} orientation="horizontal">
                      <Controller
                        control={form.control}
                        name={`exclusions.${key}`}
                        render={({ field }) => (
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={(checked) => field.onChange(Boolean(checked))}
                          />
                        )}
                      />
                      <FieldLabel>{label}</FieldLabel>
                    </Field>
                  ))}
                </div>
              </div>

              <Field>
                <FieldLabel htmlFor="eligibilityEvidenceUrl">Eligibility evidence URL</FieldLabel>
                <Input id="eligibilityEvidenceUrl" type="url" placeholder="https://secure-document-link" {...form.register("eligibilityEvidenceUrl")} />
                <p className="text-xs text-muted-foreground">Link to the signed terms, payment proof, or client evidence used to assess this request.</p>
              </Field>

              {canOverrideEligibility ? (
                <>
                  <Field>
                    <FieldLabel htmlFor="eligibilityReviewNotes">Eligibility review / override notes</FieldLabel>
                    <Textarea id="eligibilityReviewNotes" rows={3} placeholder="Record the review decision and reason for any exception" {...form.register("eligibilityReviewNotes")} />
                  </Field>
                  <Field orientation="horizontal">
                    <Controller
                      control={form.control}
                      name="manualOverride"
                      render={({ field }) => (
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      )}
                    />
                    <FieldLabel htmlFor="manualOverride">Approve an eligibility exception</FieldLabel>
                  </Field>
                </>
              ) : null}

              <Field>
                <FieldLabel htmlFor="remarks">Remarks</FieldLabel>
                <Textarea id="remarks" rows={4} placeholder="Add remarks" {...form.register("remarks")} />
              </Field>
            </FieldGroup>

            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                nativeButton={false}
                render={<Link href={paths.replacements} />}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? <Spinner data-icon="inline-start" /> : null}
                {submitting ? "Saving" : isEdit ? "Save changes" : "Open replacement"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  )
}

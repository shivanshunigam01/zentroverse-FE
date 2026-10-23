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
  GUARANTEE_MILESTONE_STATUS_LABELS,
  GUARANTEE_MILESTONE_STATUSES,
  RETENTION_STATUS_LABELS,
  RETENTION_STATUSES,
} from "@hr/constants/guarantees"
import { paths } from "@hr/constants/paths"
import { guaranteeFormSchema, type GuaranteeFormValues } from "@hr/features/guarantees/schemas"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { useAppForm } from "@hr/lib/form"
import { getErrorMessage } from "@hr/services/http"
import {
  createGuarantee,
  getGuarantee,
  guaranteeKeys,
  updateGuarantee,
  type GuaranteeMilestonePayload,
  type GuaranteePayload,
} from "@hr/services/guarantees"
import { joiningKeys, listJoinings } from "@hr/services/joinings"

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

function addDays(key: string, days: number) {
  const date = new Date(`${key}T00:00:00.000Z`)
  if (Number.isNaN(date.getTime())) return key
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

function compact(value?: string) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

function emptyMilestone() {
  return {
    status: "PENDING" as const,
    completedAt: "",
    clientFeedback: "",
    candidateFeedback: "",
  }
}

function toMilestonePayload(value: GuaranteeFormValues["milestone30"]): GuaranteeMilestonePayload {
  return {
    status: value.status,
    completedAt: compact(value.completedAt),
    clientFeedback: compact(value.clientFeedback) ?? "",
    candidateFeedback: compact(value.candidateFeedback) ?? "",
  }
}

export function GuaranteeForm({ guaranteeId }: { guaranteeId?: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const isEdit = Boolean(guaranteeId)
  const [formError, setFormError] = useState<string | null>(null)

  const guaranteeQuery = useQuery({
    queryKey: guaranteeKeys.detail(guaranteeId ?? ""),
    queryFn: () => getGuarantee(guaranteeId!),
    enabled: isEdit,
  })

  const joiningsQuery = useQuery({
    queryKey: joiningKeys.list({ limit: 50 }),
    queryFn: () => listJoinings({ limit: 50 }),
  })

  const form = useAppForm(guaranteeFormSchema, {
    defaultValues: {
      joiningId: searchParams.get("joiningId") ?? "",
      guaranteeStartDate: todayKey(),
      guaranteeEndDate: addDays(todayKey(), 90),
      milestone30: emptyMilestone(),
      milestone60: emptyMilestone(),
      milestone90: emptyMilestone(),
      retentionStatus: "IN_PROGRESS",
    },
  })

  const joiningId = form.watch("joiningId")

  useEffect(() => {
    if (isEdit) return
    const joining = (joiningsQuery.data?.items ?? []).find((item) => item.id === joiningId)
    if (!joining?.joiningDate) return
    form.setValue("guaranteeStartDate", joining.joiningDate)
    form.setValue("guaranteeEndDate", addDays(joining.joiningDate, 90))
  }, [form, isEdit, joiningId, joiningsQuery.data?.items])

  useEffect(() => {
    if (!guaranteeQuery.data) return
    const guarantee = guaranteeQuery.data
    form.reset({
      joiningId: guarantee.joiningId,
      guaranteeStartDate: guarantee.guaranteeStartDate,
      guaranteeEndDate: guarantee.guaranteeEndDate,
      milestone30: {
        status: guarantee.milestone30.status,
        completedAt: guarantee.milestone30.completedAt,
        clientFeedback: guarantee.milestone30.clientFeedback,
        candidateFeedback: guarantee.milestone30.candidateFeedback,
      },
      milestone60: {
        status: guarantee.milestone60.status,
        completedAt: guarantee.milestone60.completedAt,
        clientFeedback: guarantee.milestone60.clientFeedback,
        candidateFeedback: guarantee.milestone60.candidateFeedback,
      },
      milestone90: {
        status: guarantee.milestone90.status,
        completedAt: guarantee.milestone90.completedAt,
        clientFeedback: guarantee.milestone90.clientFeedback,
        candidateFeedback: guarantee.milestone90.candidateFeedback,
      },
      retentionStatus: guarantee.retentionStatus,
    })
  }, [form, guaranteeQuery.data])

  async function onSubmit(values: GuaranteeFormValues) {
    setFormError(null)
    const body: GuaranteePayload = {
      joiningId: values.joiningId,
      guaranteeStartDate: compact(values.guaranteeStartDate),
      guaranteeEndDate: compact(values.guaranteeEndDate),
      milestone30: toMilestonePayload(values.milestone30),
      milestone60: toMilestonePayload(values.milestone60),
      milestone90: toMilestonePayload(values.milestone90),
      retentionStatus: values.retentionStatus,
    }

    try {
      if (isEdit && guaranteeId) {
        await updateGuarantee(guaranteeId, body)
        toast.success("Guarantee tracking updated")
      } else {
        await createGuarantee(body)
        toast.success("Guarantee tracking recorded")
      }
      await queryClient.invalidateQueries({ queryKey: guaranteeKeys.all })
      router.push(paths.guarantees)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to save this guarantee"))
    }
  }

  if (isEdit && guaranteeQuery.isLoading) {
    return (
      <PageContainer>
        <PageHeader title="Edit guarantee" description="Update this guarantee follow-up." />
        <LoadingState label="Loading guarantee" />
      </PageContainer>
    )
  }

  if (isEdit && guaranteeQuery.isError) {
    return (
      <PageContainer>
        <PageHeader title="Edit guarantee" description="Update this guarantee follow-up." />
        <QueryErrorState
          message={getErrorMessage(guaranteeQuery.error, "Unable to load this guarantee")}
          onRetry={() => guaranteeQuery.refetch()}
        />
      </PageContainer>
    )
  }

  const submitting = form.formState.isSubmitting
  const errors = form.formState.errors

  function milestoneFields(
    key: "milestone30" | "milestone60" | "milestone90",
    title: string
  ) {
    return (
      <div className="space-y-4 rounded-lg border p-4">
        <p className="text-sm font-medium">{title}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor={`${key}.status`}>Status</FieldLabel>
            <NativeSelect
              id={`${key}.status`}
              className="w-full min-w-0"
              {...form.register(`${key}.status`)}
            >
              {GUARANTEE_MILESTONE_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {GUARANTEE_MILESTONE_STATUS_LABELS[value]}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel htmlFor={`${key}.completedAt`}>Completed at</FieldLabel>
            <Input id={`${key}.completedAt`} type="date" {...form.register(`${key}.completedAt`)} />
          </Field>
        </div>
        <Field>
          <FieldLabel htmlFor={`${key}.clientFeedback`}>Client feedback</FieldLabel>
          <Textarea id={`${key}.clientFeedback`} rows={3} {...form.register(`${key}.clientFeedback`)} />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${key}.candidateFeedback`}>Candidate feedback</FieldLabel>
          <Textarea
            id={`${key}.candidateFeedback`}
            rows={3}
            {...form.register(`${key}.candidateFeedback`)}
          />
        </Field>
      </div>
    )
  }

  return (
    <PageContainer width="narrow">
      <PageHeader
        eyebrow="Recruitment consultancy"
        title={isEdit ? "Edit guarantee" : "Record guarantee"}
        description="Track 30/60/90-day replacement guarantee after a candidate joins. One record per joining."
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
                <Field data-invalid={!!errors.guaranteeStartDate || undefined}>
                  <FieldLabel htmlFor="guaranteeStartDate" required>
                    Guarantee start
                  </FieldLabel>
                  <Input
                    id="guaranteeStartDate"
                    type="date"
                    {...form.register("guaranteeStartDate")}
                  />
                  <FieldError errors={[errors.guaranteeStartDate]} />
                </Field>
                <Field data-invalid={!!errors.guaranteeEndDate || undefined}>
                  <FieldLabel htmlFor="guaranteeEndDate" required>
                    Guarantee end
                  </FieldLabel>
                  <Input id="guaranteeEndDate" type="date" {...form.register("guaranteeEndDate")} />
                  <FieldError errors={[errors.guaranteeEndDate]} />
                </Field>
              </div>

              {guaranteeQuery.data?.replacementPeriodDays != null ? (
                <p className="text-sm text-muted-foreground">
                  Guarantee period: {guaranteeQuery.data.replacementPeriodDays} days from joining
                </p>
              ) : null}

              {guaranteeQuery.data?.milestone30Enabled === false ? (
                <p className="rounded-md border border-dashed p-3 text-sm text-muted-foreground">
                  30-day milestone disabled for this guarantee window
                </p>
              ) : (
                milestoneFields("milestone30", "30-day milestone")
              )}
              {guaranteeQuery.data?.milestone60Enabled === false ? (
                <p className="rounded-md border border-dashed p-3 text-sm text-muted-foreground">
                  60-day milestone disabled for this guarantee window
                </p>
              ) : (
                milestoneFields("milestone60", "60-day milestone")
              )}
              {guaranteeQuery.data?.milestone90Enabled === false ? (
                <p className="rounded-md border border-dashed p-3 text-sm text-muted-foreground">
                  90-day milestone disabled for this guarantee window
                </p>
              ) : (
                milestoneFields("milestone90", "90-day milestone")
              )}

              <Field>
                <FieldLabel htmlFor="retentionStatus">Retention status</FieldLabel>
                <NativeSelect
                  id="retentionStatus"
                  className="w-full min-w-0"
                  {...form.register("retentionStatus")}
                >
                  {RETENTION_STATUSES.map((value) => (
                    <option key={value} value={value}>
                      {RETENTION_STATUS_LABELS[value]}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
            </FieldGroup>

            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                nativeButton={false}
                render={<Link href={paths.guarantees} />}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? <Spinner data-icon="inline-start" /> : null}
                {submitting ? "Saving" : isEdit ? "Save changes" : "Record guarantee"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  )
}

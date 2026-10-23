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
  FOLLOW_UP_CANDIDATE_STATUS_LABELS,
  FOLLOW_UP_CANDIDATE_STATUSES,
  FOLLOW_UP_RISK_LEVEL_LABELS,
  FOLLOW_UP_RISK_LEVELS,
  FOLLOW_UP_TYPE_LABELS,
  FOLLOW_UP_TYPES,
  JOINING_PROBABILITY_MAX,
  JOINING_PROBABILITY_MIN,
} from "@hr/constants/follow-ups"
import { paths } from "@hr/constants/paths"
import { followUpFormSchema, type FollowUpFormValues } from "@hr/features/follow-ups/schemas"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { useAppForm } from "@hr/lib/form"
import { getErrorMessage } from "@hr/services/http"
import {
  createFollowUp,
  followUpKeys,
  getFollowUp,
  updateFollowUp,
  type FollowUpPayload,
} from "@hr/services/follow-ups"
import { listOffers, offerKeys } from "@hr/services/offers"

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

function compact(value?: string) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

export function FollowUpForm({ followUpId }: { followUpId?: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const isEdit = Boolean(followUpId)
  const [formError, setFormError] = useState<string | null>(null)

  const followUpQuery = useQuery({
    queryKey: followUpKeys.detail(followUpId ?? ""),
    queryFn: () => getFollowUp(followUpId!),
    enabled: isEdit,
  })

  const offersQuery = useQuery({
    queryKey: offerKeys.list({ limit: 50 }),
    queryFn: () => listOffers({ limit: 50 }),
  })

  const form = useAppForm(followUpFormSchema, {
    defaultValues: {
      offerId: searchParams.get("offerId") ?? "",
      followUpDate: todayKey(),
      followUpType: "CALL",
      candidateStatus: "POSITIVE",
      joiningProbability: 5,
      riskLevel: "LOW",
      remarks: "",
      nextFollowUpDate: "",
    },
  })

  useEffect(() => {
    if (!followUpQuery.data) return
    const followUp = followUpQuery.data
    form.reset({
      offerId: followUp.offerId,
      followUpDate: followUp.followUpDate,
      followUpType: followUp.followUpType,
      candidateStatus: followUp.candidateStatus,
      joiningProbability: followUp.joiningProbability,
      riskLevel: followUp.riskLevel,
      remarks: followUp.remarks,
      nextFollowUpDate: followUp.nextFollowUpDate,
    })
  }, [form, followUpQuery.data])

  async function onSubmit(values: FollowUpFormValues) {
    setFormError(null)
    const body: FollowUpPayload = {
      offerId: values.offerId,
      followUpDate: compact(values.followUpDate),
      followUpType: values.followUpType,
      candidateStatus: values.candidateStatus,
      joiningProbability: values.joiningProbability,
      riskLevel: values.riskLevel,
      remarks: compact(values.remarks) ?? "",
      nextFollowUpDate: compact(values.nextFollowUpDate),
    }

    try {
      if (isEdit && followUpId) {
        await updateFollowUp(followUpId, body)
        toast.success("Follow-up updated")
      } else {
        await createFollowUp(body)
        toast.success("Follow-up recorded")
      }
      await queryClient.invalidateQueries({ queryKey: followUpKeys.all })
      router.push(paths.followUps)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to save this follow-up"))
    }
  }

  if (isEdit && followUpQuery.isLoading) {
    return (
      <PageContainer>
        <PageHeader title="Edit follow-up" description="Update this pre-joining follow-up." />
        <LoadingState label="Loading follow-up" />
      </PageContainer>
    )
  }

  if (isEdit && followUpQuery.isError) {
    return (
      <PageContainer>
        <PageHeader title="Edit follow-up" description="Update this pre-joining follow-up." />
        <QueryErrorState
          message={getErrorMessage(followUpQuery.error, "Unable to load this follow-up")}
          onRetry={() => followUpQuery.refetch()}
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
        title={isEdit ? "Edit follow-up" : "Record follow-up"}
        description="Log a call, email, message, or meeting after an offer to track joining risk."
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
              <Field data-invalid={!!errors.offerId || undefined}>
                <FieldLabel htmlFor="offerId" required>
                  Offer
                </FieldLabel>
                <NativeSelect id="offerId" className="w-full min-w-0" {...form.register("offerId")}>
                  <option value="">Select an offer</option>
                  {(offersQuery.data?.items ?? []).map((offer) => (
                    <option key={offer.id} value={offer.id}>
                      {offer.candidate?.name || "Candidate"} · {offer.offeredDesignation || "Offer"}
                    </option>
                  ))}
                </NativeSelect>
                <FieldError errors={[errors.offerId]} />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!errors.followUpDate || undefined}>
                  <FieldLabel htmlFor="followUpDate" required>
                    Follow-up date
                  </FieldLabel>
                  <Input id="followUpDate" type="date" {...form.register("followUpDate")} />
                  <FieldError errors={[errors.followUpDate]} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="followUpType">Type</FieldLabel>
                  <NativeSelect
                    id="followUpType"
                    className="w-full min-w-0"
                    {...form.register("followUpType")}
                  >
                    {FOLLOW_UP_TYPES.map((value) => (
                      <option key={value} value={value}>
                        {FOLLOW_UP_TYPE_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="candidateStatus">Candidate status</FieldLabel>
                  <NativeSelect
                    id="candidateStatus"
                    className="w-full min-w-0"
                    {...form.register("candidateStatus")}
                  >
                    {FOLLOW_UP_CANDIDATE_STATUSES.map((value) => (
                      <option key={value} value={value}>
                        {FOLLOW_UP_CANDIDATE_STATUS_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field>
                  <FieldLabel htmlFor="riskLevel">Risk level</FieldLabel>
                  <NativeSelect
                    id="riskLevel"
                    className="w-full min-w-0"
                    {...form.register("riskLevel")}
                  >
                    {FOLLOW_UP_RISK_LEVELS.map((value) => (
                      <option key={value} value={value}>
                        {FOLLOW_UP_RISK_LEVEL_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!errors.joiningProbability || undefined}>
                  <FieldLabel htmlFor="joiningProbability">Joining probability (0–10)</FieldLabel>
                  <Input
                    id="joiningProbability"
                    type="number"
                    min={JOINING_PROBABILITY_MIN}
                    max={JOINING_PROBABILITY_MAX}
                    step={1}
                    {...form.register("joiningProbability", { valueAsNumber: true })}
                  />
                  <FieldError errors={[errors.joiningProbability]} />
                </Field>
                <Field data-invalid={!!errors.nextFollowUpDate || undefined}>
                  <FieldLabel htmlFor="nextFollowUpDate">Next follow-up date</FieldLabel>
                  <Input id="nextFollowUpDate" type="date" {...form.register("nextFollowUpDate")} />
                  <FieldError errors={[errors.nextFollowUpDate]} />
                </Field>
              </div>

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
                render={<Link href={paths.followUps} />}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? <Spinner data-icon="inline-start" /> : null}
                {submitting ? "Saving" : isEdit ? "Save changes" : "Record follow-up"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  )
}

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
  JOINING_STATUS_LABELS,
  JOINING_STATUSES,
  OFFER_STATUS_LABELS,
  OFFER_STATUSES,
} from "@hr/constants/offers"
import { paths } from "@hr/constants/paths"
import { offerFormSchema, type OfferFormValues } from "@hr/features/offers/schemas"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { useAppForm } from "@hr/lib/form"
import { getErrorMessage } from "@hr/services/http"
import {
  createOffer,
  getOffer,
  offerKeys,
  updateOffer,
  type OfferPayload,
} from "@hr/services/offers"
import { listSubmissions, submissionKeys } from "@hr/services/submissions"

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

function compact(value?: string) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

export function OfferForm({ offerId }: { offerId?: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const isEdit = Boolean(offerId)
  const [formError, setFormError] = useState<string | null>(null)

  const offerQuery = useQuery({
    queryKey: offerKeys.detail(offerId ?? ""),
    queryFn: () => getOffer(offerId!),
    enabled: isEdit,
  })

  const submissionsQuery = useQuery({
    queryKey: submissionKeys.list({ limit: 50 }),
    queryFn: () => listSubmissions({ limit: 50 }),
  })

  const form = useAppForm(offerFormSchema, {
    defaultValues: {
      submissionId: searchParams.get("submissionId") ?? "",
      selectedDate: todayKey(),
      offeredDesignation: "",
      offeredCTC: 0,
      offerDate: todayKey(),
      offerStatus: "DRAFT",
      expectedJoiningDate: "",
      actualJoiningDate: "",
      joiningStatus: "PENDING",
      remarks: "",
    },
  })

  const submissionId = form.watch("submissionId")

  useEffect(() => {
    if (isEdit || form.getValues("offeredDesignation")) return
    const submission = (submissionsQuery.data?.items ?? []).find((item) => item.id === submissionId)
    if (submission?.mandate?.position) {
      form.setValue("offeredDesignation", submission.mandate.position)
    }
  }, [form, isEdit, submissionId, submissionsQuery.data?.items])

  useEffect(() => {
    if (!offerQuery.data) return
    const offer = offerQuery.data
    form.reset({
      submissionId: offer.submissionId,
      selectedDate: offer.selectedDate,
      offeredDesignation: offer.offeredDesignation,
      offeredCTC: offer.offeredCTC,
      offerDate: offer.offerDate,
      offerStatus: offer.offerStatus,
      expectedJoiningDate: offer.expectedJoiningDate,
      actualJoiningDate: offer.actualJoiningDate,
      joiningStatus: offer.joiningStatus,
      remarks: offer.remarks,
    })
  }, [form, offerQuery.data])

  async function onSubmit(values: OfferFormValues) {
    setFormError(null)
    const body: OfferPayload = {
      submissionId: values.submissionId,
      selectedDate: compact(values.selectedDate),
      offeredDesignation: values.offeredDesignation.trim(),
      offeredCTC: values.offeredCTC,
      offerDate: compact(values.offerDate),
      offerStatus: values.offerStatus,
      expectedJoiningDate: compact(values.expectedJoiningDate),
      actualJoiningDate: compact(values.actualJoiningDate),
      joiningStatus: values.joiningStatus,
      remarks: compact(values.remarks) ?? "",
    }

    try {
      if (isEdit && offerId) {
        await updateOffer(offerId, body)
        toast.success("Offer updated")
      } else {
        await createOffer(body)
        toast.success("Offer recorded")
      }
      await queryClient.invalidateQueries({ queryKey: offerKeys.all })
      router.push(paths.offers)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to save this offer"))
    }
  }

  if (isEdit && offerQuery.isLoading) {
    return (
      <PageContainer>
        <PageHeader title="Edit offer" description="Update this offer." />
        <LoadingState label="Loading offer" />
      </PageContainer>
    )
  }

  if (isEdit && offerQuery.isError) {
    return (
      <PageContainer>
        <PageHeader title="Edit offer" description="Update this offer." />
        <QueryErrorState
          message={getErrorMessage(offerQuery.error, "Unable to load this offer")}
          onRetry={() => offerQuery.refetch()}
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
        title={isEdit ? "Edit offer" : "Record offer"}
        description="Capture designation, CTC, and joining against a client submission. Only one active offer is allowed per submission."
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
                <Field>
                  <FieldLabel htmlFor="selectedDate">Selected date</FieldLabel>
                  <Input id="selectedDate" type="date" {...form.register("selectedDate")} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="offerDate">Offer date</FieldLabel>
                  <Input id="offerDate" type="date" {...form.register("offerDate")} />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!errors.offeredDesignation || undefined}>
                  <FieldLabel htmlFor="offeredDesignation" required>
                    Offered designation
                  </FieldLabel>
                  <Input id="offeredDesignation" {...form.register("offeredDesignation")} />
                  <FieldError errors={[errors.offeredDesignation]} />
                </Field>
                <Field data-invalid={!!errors.offeredCTC || undefined}>
                  <FieldLabel htmlFor="offeredCTC" required>
                    Offered CTC
                  </FieldLabel>
                  <Input
                    id="offeredCTC"
                    type="number"
                    min={0}
                    step={1}
                    {...form.register("offeredCTC", { valueAsNumber: true })}
                  />
                  <FieldError errors={[errors.offeredCTC]} />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="offerStatus">Offer status</FieldLabel>
                  <NativeSelect
                    id="offerStatus"
                    className="w-full min-w-0"
                    {...form.register("offerStatus")}
                  >
                    {OFFER_STATUSES.map((value) => (
                      <option key={value} value={value}>
                        {OFFER_STATUS_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field>
                  <FieldLabel htmlFor="joiningStatus">Joining status</FieldLabel>
                  <NativeSelect
                    id="joiningStatus"
                    className="w-full min-w-0"
                    {...form.register("joiningStatus")}
                  >
                    {JOINING_STATUSES.map((value) => (
                      <option key={value} value={value}>
                        {JOINING_STATUS_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="expectedJoiningDate">Expected joining date</FieldLabel>
                  <Input
                    id="expectedJoiningDate"
                    type="date"
                    {...form.register("expectedJoiningDate")}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="actualJoiningDate">Actual joining date</FieldLabel>
                  <Input
                    id="actualJoiningDate"
                    type="date"
                    {...form.register("actualJoiningDate")}
                  />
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
                render={<Link href={paths.offers} />}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? <Spinner data-icon="inline-start" /> : null}
                {submitting ? "Saving" : isEdit ? "Save changes" : "Record offer"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  )
}

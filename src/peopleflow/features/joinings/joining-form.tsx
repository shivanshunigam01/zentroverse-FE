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
  JOINING_CONFIRMATION_STATUS_LABELS,
  JOINING_CONFIRMATION_STATUSES,
} from "@hr/constants/joinings"
import { paths } from "@hr/constants/paths"
import { joiningFormSchema, type JoiningFormValues } from "@hr/features/joinings/schemas"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { useAppForm } from "@hr/lib/form"
import { getErrorMessage } from "@hr/services/http"
import {
  createJoining,
  getJoining,
  joiningKeys,
  updateJoining,
  type JoiningPayload,
} from "@hr/services/joinings"
import { listOffers, offerKeys } from "@hr/services/offers"
import { listMembers, organizationKeys } from "@hr/services/organization"

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

function compact(value?: string) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

export function JoiningForm({ joiningId }: { joiningId?: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const isEdit = Boolean(joiningId)
  const [formError, setFormError] = useState<string | null>(null)

  const joiningQuery = useQuery({
    queryKey: joiningKeys.detail(joiningId ?? ""),
    queryFn: () => getJoining(joiningId!),
    enabled: isEdit,
  })

  const offersQuery = useQuery({
    queryKey: offerKeys.list({ limit: 50 }),
    queryFn: () => listOffers({ limit: 50 }),
  })

  const membersQuery = useQuery({
    queryKey: organizationKeys.members,
    queryFn: listMembers,
  })

  const form = useAppForm(joiningFormSchema, {
    defaultValues: {
      offerId: searchParams.get("offerId") ?? "",
      joiningDate: todayKey(),
      status: "EXPECTED",
      confirmedBy: "",
      confirmationDate: "",
      remarks: "",
    },
  })

  const offerId = form.watch("offerId")

  useEffect(() => {
    if (isEdit) return
    const offer = (offersQuery.data?.items ?? []).find((item) => item.id === offerId)
    if (offer?.expectedJoiningDate) {
      form.setValue("joiningDate", offer.expectedJoiningDate)
    }
  }, [form, isEdit, offerId, offersQuery.data?.items])

  useEffect(() => {
    if (!joiningQuery.data) return
    const joining = joiningQuery.data
    form.reset({
      offerId: joining.offerId,
      joiningDate: joining.joiningDate,
      status: joining.status,
      confirmedBy: joining.confirmedById,
      confirmationDate: joining.confirmationDate,
      remarks: joining.remarks,
    })
  }, [form, joiningQuery.data])

  async function onSubmit(values: JoiningFormValues) {
    setFormError(null)
    const body: JoiningPayload = {
      offerId: values.offerId,
      joiningDate: compact(values.joiningDate),
      status: values.status,
      confirmedBy: compact(values.confirmedBy),
      confirmationDate: compact(values.confirmationDate),
      remarks: compact(values.remarks) ?? "",
    }

    try {
      if (isEdit && joiningId) {
        await updateJoining(joiningId, body)
        toast.success("Joining updated")
      } else {
        await createJoining(body)
        toast.success("Joining recorded")
      }
      await queryClient.invalidateQueries({ queryKey: joiningKeys.all })
      router.push(paths.joinings)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to save this joining"))
    }
  }

  if (isEdit && joiningQuery.isLoading) {
    return (
      <PageContainer>
        <PageHeader title="Edit joining" description="Update this joining confirmation." />
        <LoadingState label="Loading joining" />
      </PageContainer>
    )
  }

  if (isEdit && joiningQuery.isError) {
    return (
      <PageContainer>
        <PageHeader title="Edit joining" description="Update this joining confirmation." />
        <QueryErrorState
          message={getErrorMessage(joiningQuery.error, "Unable to load this joining")}
          onRetry={() => joiningQuery.refetch()}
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
        title={isEdit ? "Edit joining" : "Record joining"}
        description="Confirm expected, joined, no-show, or withdrawn against an offer. One joining record per offer."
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
                <Field data-invalid={!!errors.joiningDate || undefined}>
                  <FieldLabel htmlFor="joiningDate" required>
                    Joining date
                  </FieldLabel>
                  <Input id="joiningDate" type="date" {...form.register("joiningDate")} />
                  <FieldError errors={[errors.joiningDate]} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="status">Status</FieldLabel>
                  <NativeSelect id="status" className="w-full min-w-0" {...form.register("status")}>
                    {JOINING_CONFIRMATION_STATUSES.map((value) => (
                      <option key={value} value={value}>
                        {JOINING_CONFIRMATION_STATUS_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="confirmedBy">Confirmed by</FieldLabel>
                  <NativeSelect
                    id="confirmedBy"
                    className="w-full min-w-0"
                    {...form.register("confirmedBy")}
                  >
                    <option value="">Not confirmed</option>
                    {(membersQuery.data ?? []).map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field>
                  <FieldLabel htmlFor="confirmationDate">Confirmation date</FieldLabel>
                  <Input id="confirmationDate" type="date" {...form.register("confirmationDate")} />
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
                render={<Link href={paths.joinings} />}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? <Spinner data-icon="inline-start" /> : null}
                {submitting ? "Saving" : isEdit ? "Save changes" : "Record joining"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  )
}

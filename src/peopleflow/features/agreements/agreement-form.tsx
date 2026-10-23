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
import {
  AGREEMENT_FEE_TYPE_LABELS,
  AGREEMENT_FEE_TYPES,
  AGREEMENT_STATUS_LABELS,
  AGREEMENT_STATUSES,
} from "@hr/constants/agreements"
import { paths } from "@hr/constants/paths"
import { agreementFormSchema, type AgreementFormValues } from "@hr/features/agreements/schemas"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { applyApiFieldErrors, useAppForm } from "@hr/lib/form"
import {
  agreementKeys,
  createAgreement,
  getAgreement,
  updateAgreement,
  type AgreementPayload,
} from "@hr/services/agreements"
import { clientKeys, listClients } from "@hr/services/clients"
import { getErrorMessage } from "@hr/services/http"

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

function compact(value?: string) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

export function AgreementForm({ agreementId }: { agreementId?: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const isEdit = Boolean(agreementId)
  const [formError, setFormError] = useState<string | null>(null)
  const presetClientId = searchParams.get("clientId") ?? ""

  const agreementQuery = useQuery({
    queryKey: agreementKeys.detail(agreementId ?? ""),
    queryFn: () => getAgreement(agreementId!),
    enabled: isEdit,
  })

  const clientsQuery = useQuery({
    queryKey: clientKeys.list({ limit: 50 }),
    queryFn: () => listClients({ limit: 50 }),
  })

  const form = useAppForm(agreementFormSchema, {
    defaultValues: {
      clientId: presetClientId,
      effectiveDate: todayKey(),
      expiryDate: "",
      signedDate: "",
      recruitmentFee: 8.33,
      feeType: "PERCENTAGE",
      paymentTermsDays: 15,
      gstRatePercent: 18,
      gstSplitMode: "CGST_SGST" as const,
      ownershipPeriodMonths: 12,
      duplicateNotificationDays: 3,
      replacementPeriodDays: 90,
      status: "DRAFT",
      signedDocumentUrl: "",
    },
  })

  useEffect(() => {
    if (!agreementQuery.data) {
      return
    }

    const agreement = agreementQuery.data
    form.reset({
      clientId: agreement.clientId,
      effectiveDate: agreement.effectiveDate,
      expiryDate: agreement.expiryDate,
      signedDate: agreement.signedDate,
      recruitmentFee: agreement.commercialTerms.recruitmentFee,
      feeType: agreement.commercialTerms.feeType,
      paymentTermsDays: agreement.commercialTerms.paymentTermsDays,
      gstRatePercent: agreement.commercialTerms.gstRatePercent ?? 18,
      gstSplitMode:
        (agreement.commercialTerms.gstSplitMode as "CGST_SGST" | "IGST" | "NONE") || "CGST_SGST",
      ownershipPeriodMonths: agreement.ownershipPeriodMonths,
      duplicateNotificationDays: agreement.duplicateNotificationDays,
      replacementPeriodDays: agreement.replacementPeriodDays,
      status: agreement.storedStatus ?? agreement.status,
      signedDocumentUrl: agreement.signedDocument?.fileUrl ?? "",
    })
  }, [agreementQuery.data, form])

  async function onSubmit(values: AgreementFormValues) {
    setFormError(null)
    const body: AgreementPayload = {
      clientId: values.clientId,
      effectiveDate: values.effectiveDate,
      expiryDate: compact(values.expiryDate),
      signedDate: compact(values.signedDate),
      commercialTerms: {
        recruitmentFee: values.recruitmentFee,
        feeType: values.feeType,
        paymentTermsDays: values.paymentTermsDays,
        gstRatePercent: values.gstRatePercent,
        gstSplitMode: values.gstSplitMode,
      },
      ownershipPeriodMonths: values.ownershipPeriodMonths,
      duplicateNotificationDays: values.duplicateNotificationDays,
      replacementPeriodDays: values.replacementPeriodDays,
      status: values.status,
      signedDocument: compact(values.signedDocumentUrl) ?? (isEdit ? null : undefined),
    }

    try {
      if (isEdit && agreementId) {
        await updateAgreement(agreementId, body)
        toast.success("Agreement updated")
      } else {
        await createAgreement(body)
        toast.success("Agreement created")
      }
      await queryClient.invalidateQueries({ queryKey: agreementKeys.all })
      router.push(paths.agreements)
    } catch (error) {
      applyApiFieldErrors(error, form.setError, {
        signedDocument: "signedDocumentUrl",
        commercialTerms: "recruitmentFee",
      })
      setFormError(getErrorMessage(error, "Unable to save this agreement"))
    }
  }

  if (isEdit && agreementQuery.isLoading) {
    return (
      <PageContainer>
        <PageHeader title="Edit agreement" description="Update commercial terms." />
        <LoadingState label="Loading agreement" />
      </PageContainer>
    )
  }

  if (isEdit && agreementQuery.isError) {
    return (
      <PageContainer>
        <PageHeader title="Edit agreement" description="Update commercial terms." />
        <QueryErrorState
          message={getErrorMessage(agreementQuery.error, "Unable to load this agreement")}
          onRetry={() => agreementQuery.refetch()}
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
        title={isEdit ? "Edit agreement" : "Add agreement"}
        description="Numbers are generated automatically. Set fee, ownership, and replacement cover."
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
              <Field data-invalid={!!errors.clientId || undefined}>
                <FieldLabel htmlFor="clientId" required>
                  Client
                </FieldLabel>
                <NativeSelect
                  id="clientId"
                  className="w-full min-w-0"
                  disabled={clientsQuery.isLoading}
                  {...form.register("clientId")}
                >
                  <option value="">Select a client</option>
                  {(clientsQuery.data?.items ?? []).map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.companyName}
                    </option>
                  ))}
                </NativeSelect>
                <FieldError errors={[errors.clientId]} />
              </Field>

              <div className="grid gap-4 sm:grid-cols-3">
                <Field data-invalid={!!errors.effectiveDate || undefined}>
                  <FieldLabel htmlFor="effectiveDate" required>
                    Effective date
                  </FieldLabel>
                  <Input id="effectiveDate" type="date" {...form.register("effectiveDate")} />
                  <FieldError errors={[errors.effectiveDate]} />
                </Field>
                <Field data-invalid={!!errors.expiryDate || undefined}>
                  <FieldLabel htmlFor="expiryDate">Expiry date</FieldLabel>
                  <Input id="expiryDate" type="date" {...form.register("expiryDate")} />
                  <FieldError errors={[errors.expiryDate]} />
                </Field>
                <Field data-invalid={!!errors.signedDate || undefined}>
                  <FieldLabel htmlFor="signedDate">Signed date</FieldLabel>
                  <Input id="signedDate" type="date" {...form.register("signedDate")} />
                  <FieldError errors={[errors.signedDate]} />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Field>
                  <FieldLabel htmlFor="feeType">Fee type</FieldLabel>
                  <NativeSelect id="feeType" className="w-full min-w-0" {...form.register("feeType")}>
                    {AGREEMENT_FEE_TYPES.map((value) => (
                      <option key={value} value={value}>
                        {AGREEMENT_FEE_TYPE_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field data-invalid={!!errors.recruitmentFee || undefined}>
                  <FieldLabel htmlFor="recruitmentFee">Recruitment fee</FieldLabel>
                  <Input
                    id="recruitmentFee"
                    type="number"
                    step="0.01"
                    min="0"
                    {...form.register("recruitmentFee")}
                  />
                  <FieldError errors={[errors.recruitmentFee]} />
                </Field>
                <Field data-invalid={!!errors.paymentTermsDays || undefined}>
                  <FieldLabel htmlFor="paymentTermsDays">Payment terms (days)</FieldLabel>
                  <Input
                    id="paymentTermsDays"
                    type="number"
                    min="0"
                    max="365"
                    {...form.register("paymentTermsDays")}
                  />
                  <FieldError errors={[errors.paymentTermsDays]} />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="gstRatePercent">GST rate %</FieldLabel>
                  <Input
                    id="gstRatePercent"
                    type="number"
                    min="0"
                    max="100"
                    {...form.register("gstRatePercent")}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="gstSplitMode">GST split</FieldLabel>
                  <NativeSelect
                    id="gstSplitMode"
                    className="w-full min-w-0"
                    {...form.register("gstSplitMode")}
                  >
                    <option value="CGST_SGST">CGST + SGST</option>
                    <option value="IGST">IGST</option>
                    <option value="NONE">None</option>
                  </NativeSelect>
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Field data-invalid={!!errors.ownershipPeriodMonths || undefined}>
                  <FieldLabel htmlFor="ownershipPeriodMonths">Ownership (months)</FieldLabel>
                  <Input
                    id="ownershipPeriodMonths"
                    type="number"
                    min="0"
                    max="120"
                    {...form.register("ownershipPeriodMonths")}
                  />
                  <FieldError errors={[errors.ownershipPeriodMonths]} />
                </Field>
                <Field data-invalid={!!errors.duplicateNotificationDays || undefined}>
                  <FieldLabel htmlFor="duplicateNotificationDays">Duplicate notice (days)</FieldLabel>
                  <Input
                    id="duplicateNotificationDays"
                    type="number"
                    min="0"
                    max="365"
                    {...form.register("duplicateNotificationDays")}
                  />
                  <FieldError errors={[errors.duplicateNotificationDays]} />
                </Field>
                <Field data-invalid={!!errors.replacementPeriodDays || undefined}>
                  <FieldLabel htmlFor="replacementPeriodDays">Replacement (days)</FieldLabel>
                  <Input
                    id="replacementPeriodDays"
                    type="number"
                    min="0"
                    max="730"
                    {...form.register("replacementPeriodDays")}
                  />
                  <FieldError errors={[errors.replacementPeriodDays]} />
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="status">Status</FieldLabel>
                <NativeSelect id="status" className="w-full min-w-0" {...form.register("status")}>
                  {AGREEMENT_STATUSES.map((value) => (
                    <option key={value} value={value}>
                      {AGREEMENT_STATUS_LABELS[value]}
                    </option>
                  ))}
                </NativeSelect>
              </Field>

              <Field data-invalid={!!errors.signedDocumentUrl || undefined}>
                <FieldLabel htmlFor="signedDocumentUrl">Signed document URL</FieldLabel>
                <Input
                  id="signedDocumentUrl"
                  placeholder="https://"
                  {...form.register("signedDocumentUrl")}
                />
                <FieldError errors={[errors.signedDocumentUrl]} />
              </Field>
            </FieldGroup>

            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                nativeButton={false}
                render={<Link href={paths.agreements} />}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? <Spinner data-icon="inline-start" /> : null}
                {submitting ? "Saving" : isEdit ? "Save changes" : "Create agreement"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  )
}

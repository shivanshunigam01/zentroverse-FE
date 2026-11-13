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
  CANDIDATE_CONSENT_METHOD_LABELS,
  CANDIDATE_CONSENT_METHODS,
  CANDIDATE_CONSENT_PURPOSE_LABELS,
  CANDIDATE_CONSENT_PURPOSES,
} from "@hr/constants/candidates"
import { paths } from "@hr/constants/paths"
import { consentFormSchema, type ConsentFormValues } from "@hr/features/consents/schemas"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { useAppForm } from "@hr/lib/form"
import { candidateKeys, listConsultancyCandidates } from "@hr/services/candidates"
import {
  consentKeys,
  createConsent,
  getConsent,
  updateConsent,
  type ConsentPayload,
} from "@hr/services/consents"
import { getErrorMessage } from "@hr/services/http"
import { listMandates, mandateKeys } from "@hr/services/mandates"

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

function compact(value?: string) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

export function ConsentForm({ consentId }: { consentId?: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const isEdit = Boolean(consentId)
  const [formError, setFormError] = useState<string | null>(null)

  const consentQuery = useQuery({
    queryKey: consentKeys.detail(consentId ?? ""),
    queryFn: () => getConsent(consentId!),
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

  const form = useAppForm(consentFormSchema, {
    defaultValues: {
      candidateId: searchParams.get("candidateId") ?? "",
      mandateId: searchParams.get("mandateId") ?? "",
      consentGiven: true,
      consentStatement: "I agree that [agency] may share my profile with [client] for [role] and contact me about this opportunity. I understand I can withdraw this consent by contacting [privacy contact].",
      candidateConfirmed: false,
      consentDate: todayKey(),
      consentMethod: "FORM",
      consentPurpose: "SOURCING",
      consentDocumentUrl: "",
      expiryDate: "",
    },
  })

  useEffect(() => {
    if (!consentQuery.data) return
    const consent = consentQuery.data
    form.reset({
      candidateId: consent.candidateId,
      mandateId: consent.mandateId,
      consentGiven: consent.consentGiven && !consent.withdrawnAt,
      consentStatement: consent.consentStatement || "",
      candidateConfirmed: consent.candidateConfirmed,
      consentDate: consent.consentDate,
      consentMethod: consent.consentMethod,
      consentPurpose: consent.consentPurpose,
      consentDocumentUrl: consent.consentDocument?.fileUrl ?? "",
      expiryDate: consent.expiryDate,
    })
  }, [consentQuery.data, form])

  async function onSubmit(values: ConsentFormValues) {
    setFormError(null)
    const body: ConsentPayload = {
      candidateId: values.candidateId,
      mandateId: values.mandateId,
      consentGiven: values.consentGiven,
      consentStatement: values.consentStatement,
      candidateConfirmed: values.candidateConfirmed,
      consentDate: compact(values.consentDate),
      consentMethod: values.consentMethod,
      consentPurpose: values.consentPurpose,
      consentDocument: compact(values.consentDocumentUrl) ?? (isEdit ? null : undefined),
      expiryDate: compact(values.expiryDate),
    }

    try {
      if (isEdit && consentId) {
        await updateConsent(consentId, body)
        toast.success("Consent updated")
      } else {
        await createConsent(body)
        toast.success("Consent recorded")
      }
      await queryClient.invalidateQueries({ queryKey: consentKeys.all })
      router.push(paths.consents)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to save this consent"))
    }
  }

  if (isEdit && consentQuery.isLoading) {
    return (
      <PageContainer>
        <PageHeader title="Edit consent" description="Update this consent record." />
        <LoadingState label="Loading consent" />
      </PageContainer>
    )
  }

  if (isEdit && consentQuery.isError) {
    return (
      <PageContainer>
        <PageHeader title="Edit consent" description="Update this consent record." />
        <QueryErrorState
          message={getErrorMessage(consentQuery.error, "Unable to load this consent")}
          onRetry={() => consentQuery.refetch()}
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
        title={isEdit ? "Edit consent" : "Record consent"}
        description="Link a candidate to a mandate with method, purpose, and optional evidence."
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

              <Field orientation="horizontal">
                <Controller
                  control={form.control}
                  name="consentGiven"
                  render={({ field }) => (
                    <Switch
                      id="consentGiven"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
                <FieldLabel htmlFor="consentGiven">Consent given</FieldLabel>
              </Field>
              <Field data-invalid={!!errors.consentStatement || undefined}>
                <FieldLabel htmlFor="consentStatement" required>Consent wording shared with candidate</FieldLabel>
                <Textarea id="consentStatement" rows={4} {...form.register("consentStatement")} />
                <FieldError errors={[errors.consentStatement]} />
              </Field>
              <Field orientation="horizontal" data-invalid={!!errors.candidateConfirmed || undefined}>
                <Controller control={form.control} name="candidateConfirmed" render={({ field }) => (
                  <Switch id="candidateConfirmed" checked={field.value} onCheckedChange={field.onChange} />
                )} />
                <FieldLabel htmlFor="candidateConfirmed">Candidate affirmatively confirmed this wording</FieldLabel>
                <FieldError errors={[errors.candidateConfirmed]} />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="consentDate">Consent date</FieldLabel>
                  <Input id="consentDate" type="date" {...form.register("consentDate")} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="expiryDate">Expiry date</FieldLabel>
                  <Input id="expiryDate" type="date" {...form.register("expiryDate")} />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="consentMethod">Method</FieldLabel>
                  <NativeSelect
                    id="consentMethod"
                    className="w-full min-w-0"
                    {...form.register("consentMethod")}
                  >
                    {CANDIDATE_CONSENT_METHODS.map((value) => (
                      <option key={value} value={value}>
                        {CANDIDATE_CONSENT_METHOD_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field>
                  <FieldLabel htmlFor="consentPurpose">Purpose</FieldLabel>
                  <NativeSelect
                    id="consentPurpose"
                    className="w-full min-w-0"
                    {...form.register("consentPurpose")}
                  >
                    {CANDIDATE_CONSENT_PURPOSES.map((value) => (
                      <option key={value} value={value}>
                        {CANDIDATE_CONSENT_PURPOSE_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
              </div>

              <Field data-invalid={!!errors.consentDocumentUrl || undefined}>
                <FieldLabel htmlFor="consentDocumentUrl">Consent document URL</FieldLabel>
                <Input
                  id="consentDocumentUrl"
                  placeholder="https://"
                  {...form.register("consentDocumentUrl")}
                />
                <FieldError errors={[errors.consentDocumentUrl]} />
              </Field>
            </FieldGroup>

            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                nativeButton={false}
                render={<Link href={paths.consents} />}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? <Spinner data-icon="inline-start" /> : null}
                {submitting ? "Saving" : isEdit ? "Save changes" : "Record consent"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  )
}

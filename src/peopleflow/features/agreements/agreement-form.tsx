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
import { Textarea } from "@hr/components/ui/textarea"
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

function agreementTemplate(values: AgreementFormValues, clientName: string) {
  const fee = values.feeType === "PERCENTAGE"
    ? `${values.recruitmentFee}% of the candidate's agreed annual CTC`
    : `INR ${values.recruitmentFee.toLocaleString("en-IN")} per successful placement`
  const endDate = values.expiryDate || "until terminated by written notice"
  return [
    `MASTER RECRUITMENT SERVICES AGREEMENT — ${values.agreementNumber || "[Agreement number assigned on save]"}`,
    `Effective date: ${values.effectiveDate}`,
    "",
    `PARTIES. This agreement is between ${clientName || "[Client legal entity]"} (Client) and Zentroverse (Recruitment Provider). The parties confirm that their authorized signatories may execute this agreement.`,
    "",
    "1. SERVICES. The Recruitment Provider will source, screen and introduce candidates for roles approved by the Client in written job mandates. The Client will provide accurate role requirements, compensation ranges, interview feedback and hiring decisions in a timely manner. A mandate does not guarantee a particular number of candidates or a hire.",
    "",
    `2. FEES AND PAYMENT. The fee is ${fee}. The Recruitment Provider may invoice upon the candidate's start date. Invoices are payable within ${values.paymentTermsDays} days of receipt. Applicable GST is ${values.gstRatePercent}% (${values.gstSplitMode.replaceAll("_", " ")}) and will be shown on the invoice as required by law.`,
    "",
    `3. CANDIDATE OWNERSHIP AND DUPLICATES. Candidate ownership lasts ${values.ownershipPeriodMonths} months from introduction. The Client must notify the Recruitment Provider in writing within ${values.duplicateNotificationDays} days if the candidate was already known to or active with the Client, and provide supporting records.`,
    "",
    `4. REPLACEMENT. If a placed candidate leaves within ${values.replacementPeriodDays} days of starting, the Recruitment Provider will provide one replacement search for the same role, subject to the Client having paid the invoice on time and cooperating with the search. A cash refund is not included unless agreed in writing.`,
    "",
    "5. CONFIDENTIALITY AND PERSONAL DATA. Each party will protect the other party's confidential information and use it only to perform this agreement. Candidate personal data will be used only for recruitment and handled under applicable privacy and data-protection requirements. Each party will restrict access to people who need it and promptly report a suspected data incident to the other party.",
    "",
    `6. TERM AND TERMINATION. This agreement begins on ${values.effectiveDate} and continues ${endDate}. Either party may terminate by written notice. Termination does not remove payment obligations for candidates introduced before the termination date.`,
    "",
    "7. GENERAL. The parties are independent contractors. Changes and role-specific exceptions must be agreed in writing by authorized representatives. Governing law, dispute forum, notice addresses and any other negotiated provisions should be completed in Additional agreed terms before signature.",
    "",
    `ADDITIONAL AGREED TERMS\n${values.additionalTerms?.trim() || "[Add governing law, dispute forum, notice details, and any negotiated terms before signing.]"}`,
    "",
    "SIGNATURES. Each signatory confirms authority to sign for the named party and agrees to use the electronic signature recorded with this agreement.",
  ].join("\n")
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
      clientSignerName: "",
      clientSignerTitle: "",
      clientSignerEmail: "",
      clientSignatureText: "",
      clientSignatureConfirmed: false,
      agencySignatureConfirmed: false,
      additionalTerms: "",
      agreementNumber: "",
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
      clientSignerName: agreement.clientSignature?.name ?? "",
      clientSignerTitle: agreement.clientSignature?.title ?? "",
      clientSignerEmail: agreement.clientSignature?.email ?? "",
      clientSignatureText: agreement.clientSignature?.typedName ?? "",
      clientSignatureConfirmed: Boolean(agreement.clientSignature),
      agencySignatureConfirmed: Boolean(agreement.agencySignature),
      additionalTerms: agreement.additionalTerms ?? "",
      agreementNumber: agreement.agreementNumber,
    })
  }, [agreementQuery.data, form])

  async function onSubmit(values: AgreementFormValues) {
    setFormError(null)
    if (isEdit && agreementQuery.data?.storedStatus === "ACTIVE" && values.status === "ACTIVE") {
      setFormError("This agreement has been executed and is locked. Create a new agreement for amended terms, or change its status to Terminated.")
      return
    }
    const clientName = (clientsQuery.data?.items ?? []).find((item) => item.id === values.clientId)?.companyName ?? "[Client legal entity]"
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
      agreementText: values.status === "ACTIVE" ? agreementTemplate(values, clientName) : undefined,
      additionalTerms: compact(values.additionalTerms),
      clientSignature: values.status === "ACTIVE" ? {
        name: values.clientSignerName!.trim(),
        title: compact(values.clientSignerTitle),
        email: values.clientSignerEmail!.trim(),
        typedName: values.clientSignatureText!.trim(),
        consentConfirmed: true,
      } : undefined,
      agencySignatureConfirmed: values.status === "ACTIVE" ? true : undefined,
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
  const watched = form.watch()
  const selectedClientName = (clientsQuery.data?.items ?? []).find((item) => item.id === watched.clientId)?.companyName ?? "[Client legal entity]"
  const preview = agreementTemplate(watched, selectedClientName)

  function downloadAgreementDraft() {
    const active = isEdit && agreementQuery.data?.storedStatus === "ACTIVE"
    const contractText = active ? agreementQuery.data!.agreementText : preview
    const signatureText = active && agreementQuery.data?.clientSignature && agreementQuery.data.agencySignature
      ? `\n\nCLIENT SIGNATURE\n${agreementQuery.data.clientSignature.name} (${agreementQuery.data.clientSignature.title})\n${agreementQuery.data.clientSignature.email}\nTyped electronic signature: ${agreementQuery.data.clientSignature.typedName}\nSigned: ${new Date(agreementQuery.data.clientSignature.signedAt).toLocaleString()}\n\nRECRUITMENT PROVIDER SIGNATURE\n${agreementQuery.data.agencySignature.signer?.name || "PeopleFlow user"}\n${agreementQuery.data.agencySignature.signer?.email || ""}\nSigned: ${new Date(agreementQuery.data.agencySignature.signedAt).toLocaleString()}\n`
      : ""
    const escaped = `${contractText}${signatureText}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>MRSA draft</title><style>body{font:14px/1.65 Arial,sans-serif;color:#222;max-width:850px;margin:48px auto;padding:0 28px}pre{white-space:pre-wrap;font:inherit}@media print{body{margin:0 auto}}</style></head><body><pre>${escaped}</pre></body></html>`
    const file = new Blob([html], { type: "text/html;charset=utf-8" })
    const url = URL.createObjectURL(file)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = `MRSA-${watched.agreementNumber || "draft"}${active ? "-executed" : "-draft"}.html`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <PageContainer width="narrow">
      <PageHeader
        eyebrow="Recruitment consultancy"
        title={isEdit ? "Edit agreement" : "Add agreement"}
        description="Build a recruitment services agreement, review its generated terms, and record both parties' signatures."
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

              <section className="space-y-4 rounded-xl border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-semibold">MRSA template preview</h3>
                    <p className="text-sm text-muted-foreground">Generated from the commercial terms above. Add any negotiated clauses before signing.</p>
                  </div>
                  <Button type="button" variant="outline" onClick={downloadAgreementDraft}>{isEdit && agreementQuery.data?.storedStatus === "ACTIVE" ? "Download executed agreement" : "Download / print draft"}</Button>
                </div>
                <pre className="max-h-80 overflow-auto whitespace-pre-wrap rounded-lg bg-muted/40 p-4 text-xs leading-5">{isEdit && agreementQuery.data?.storedStatus === "ACTIVE" ? agreementQuery.data.agreementText : preview}</pre>
                {isEdit && agreementQuery.data?.clientSignature && agreementQuery.data.agencySignature ? (
                  <div className="rounded-lg border p-3 text-sm">
                    <p className="font-medium">Executed electronically</p>
                    <p>Client: {agreementQuery.data.clientSignature.name} · {new Date(agreementQuery.data.clientSignature.signedAt).toLocaleString()}</p>
                    <p>Provider: {agreementQuery.data.agencySignature.signer?.name || "PeopleFlow user"} · {new Date(agreementQuery.data.agencySignature.signedAt).toLocaleString()}</p>
                  </div>
                ) : null}
                <Field data-invalid={!!errors.additionalTerms || undefined}>
                  <FieldLabel htmlFor="additionalTerms">Additional agreed terms</FieldLabel>
                  <Textarea id="additionalTerms" placeholder="Governing law, dispute forum, notice details, client-specific clauses" {...form.register("additionalTerms")} />
                  <FieldError errors={[errors.additionalTerms]} />
                </Field>
              </section>

              <section className="space-y-4 rounded-xl border p-4">
                <h3 className="font-semibold">Signature and execution</h3>
                <p className="text-sm text-muted-foreground">Use this capture when the client signatory is present in person or on a shared signing session. The authenticated PeopleFlow user is recorded as the provider signatory.</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field data-invalid={!!errors.clientSignerName || undefined}><FieldLabel htmlFor="clientSignerName">Client signatory name</FieldLabel><Input id="clientSignerName" {...form.register("clientSignerName")} /><FieldError errors={[errors.clientSignerName]} /></Field>
                  <Field><FieldLabel htmlFor="clientSignerTitle">Client signatory title</FieldLabel><Input id="clientSignerTitle" {...form.register("clientSignerTitle")} /></Field>
                  <Field data-invalid={!!errors.clientSignerEmail || undefined}><FieldLabel htmlFor="clientSignerEmail">Client signatory email</FieldLabel><Input id="clientSignerEmail" type="email" {...form.register("clientSignerEmail")} /><FieldError errors={[errors.clientSignerEmail]} /></Field>
                  <Field data-invalid={!!errors.clientSignatureText || undefined}><FieldLabel htmlFor="clientSignatureText">Client electronic signature</FieldLabel><Input id="clientSignatureText" placeholder="Type the signatory's full name" {...form.register("clientSignatureText")} /><FieldError errors={[errors.clientSignatureText]} /></Field>
                </div>
                <Field data-invalid={!!errors.clientSignatureConfirmed || undefined}>
                  <label className="flex items-start gap-2 text-sm"><input type="checkbox" {...form.register("clientSignatureConfirmed")} /> Client signatory confirms they reviewed this agreement, are authorized to sign, and consent to this electronic signature.</label>
                  <FieldError errors={[errors.clientSignatureConfirmed]} />
                </Field>
                <Field data-invalid={!!errors.agencySignatureConfirmed || undefined}>
                  <label className="flex items-start gap-2 text-sm"><input type="checkbox" {...form.register("agencySignatureConfirmed")} /> I confirm I am authorized to sign for the Recruitment Provider.</label>
                  <FieldError errors={[errors.agencySignatureConfirmed]} />
                </Field>
                <p className="text-xs text-muted-foreground">Setting status to Active records the signatures, signers, and timestamp in the audit trail. For remote signing, use the signed-document link field to attach the executed copy.</p>
              </section>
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

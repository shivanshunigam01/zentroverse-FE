"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useFieldArray } from "react-hook-form"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { AlertCircle, Plus, Trash2 } from "lucide-react"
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
  CLIENT_KYC_LABELS,
  CLIENT_KYC_STATUSES,
  CLIENT_ONBOARDING_LABELS,
  CLIENT_ONBOARDING_STATUSES,
  CLIENT_STATUS_LABELS,
  CLIENT_STATUSES,
} from "@hr/constants/clients"
import { paths } from "@hr/constants/paths"
import { clientFormSchema, type ClientFormValues } from "@hr/features/clients/schemas"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { useAppForm } from "@hr/lib/form"
import {
  clientKeys,
  createClient,
  getClient,
  updateClient,
  type ClientPayload,
} from "@hr/services/clients"
import { getErrorMessage } from "@hr/services/http"

const emptyValues: ClientFormValues = {
  companyName: "",
  legalEntityName: "",
  industry: "",
  website: "",
  GSTNumber: "",
  PANNumber: "",
  registeredAddress: "",
  city: "",
  state: "",
  country: "",
  contactPersons: [{ name: "", designation: "", email: "", phone: "" }],
  status: "LEAD",
  onboardingStatus: "PENDING",
  KYCStatus: "PENDING",
  invoiceSubmissionProcess: "",
  purchaseOrderRequired: false,
  purchaseOrderRequirements: "",
  vendorCode: "",
  paymentCycleDays: 30,
  authorizedSignatory: "",
  escalationContact: "",
  termsApproved: false,
  termsApprovedAt: "",
  kycEvidence: [{ documentType: "", fileName: "", evidenceUrl: "", status: "PENDING", reviewNotes: "" }],
  notes: "",
}

function compact(value?: string) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

export function ClientForm({ clientId }: { clientId?: string }) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const isEdit = Boolean(clientId)
  const [formError, setFormError] = useState<string | null>(null)

  const clientQuery = useQuery({
    queryKey: clientKeys.detail(clientId ?? ""),
    queryFn: () => getClient(clientId!),
    enabled: isEdit,
  })

  const form = useAppForm(clientFormSchema, { defaultValues: emptyValues })
  const contacts = useFieldArray({ control: form.control, name: "contactPersons" })
  const kycEvidence = useFieldArray({ control: form.control, name: "kycEvidence" })

  useEffect(() => {
    if (!clientQuery.data) {
      return
    }

    const client = clientQuery.data
    form.reset({
      companyName: client.companyName,
      legalEntityName: client.legalEntityName,
      industry: client.industry,
      website: client.website,
      GSTNumber: client.GSTNumber,
      PANNumber: client.PANNumber,
      registeredAddress: client.registeredAddress,
      city: client.city,
      state: client.state,
      country: client.country,
      contactPersons: client.contactPersons.length
        ? client.contactPersons.map((person) => ({
            name: person.name,
            designation: person.designation,
            email: person.email,
            phone: person.phone,
          }))
        : [{ name: "", designation: "", email: "", phone: "" }],
      status: client.status,
      onboardingStatus: client.onboardingStatus,
      KYCStatus: client.KYCStatus,
      kycEvidence: client.kycEvidence.length
        ? client.kycEvidence.map((evidence) => ({
            id: evidence.id,
            documentType: evidence.documentType,
            fileName: evidence.fileName,
            evidenceUrl: evidence.evidenceUrl,
            status: evidence.status,
            reviewNotes: evidence.reviewNotes,
          }))
        : [{ documentType: "", fileName: "", evidenceUrl: "", status: "PENDING", reviewNotes: "" }],
      invoiceSubmissionProcess: client.invoiceSubmissionProcess,
      purchaseOrderRequired: client.purchaseOrderRequired,
      purchaseOrderRequirements: client.purchaseOrderRequirements,
      vendorCode: client.vendorCode,
      paymentCycleDays: client.paymentCycleDays,
      authorizedSignatory: client.authorizedSignatory,
      escalationContact: client.escalationContact,
      termsApproved: client.termsApproved,
      termsApprovedAt: client.termsApprovedAt?.slice(0, 10) ?? "",
      notes: client.notes,
    })
  }, [clientQuery.data, form])

  async function onSubmit(values: ClientFormValues) {
    setFormError(null)
    const body: ClientPayload = {
      companyName: values.companyName,
      legalEntityName: compact(values.legalEntityName),
      industry: compact(values.industry),
      website: compact(values.website),
      GSTNumber: compact(values.GSTNumber),
      PANNumber: compact(values.PANNumber),
      registeredAddress: compact(values.registeredAddress),
      city: compact(values.city),
      state: compact(values.state),
      country: compact(values.country),
      contactPersons: (values.contactPersons ?? [])
        .filter((person) => person.name.trim())
        .map((person) => ({
          name: person.name.trim(),
          designation: compact(person.designation),
          email: compact(person.email),
          phone: compact(person.phone),
        })),
      status: values.status,
      onboardingStatus: values.onboardingStatus,
      KYCStatus: values.KYCStatus,
      kycEvidence: (values.kycEvidence ?? []).filter((evidence) => evidence.documentType.trim() || evidence.evidenceUrl.trim()).map((evidence) => ({
        id: evidence.id,
        documentType: evidence.documentType.trim(),
        fileName: compact(evidence.fileName),
        evidenceUrl: evidence.evidenceUrl.trim(),
        status: evidence.status,
        reviewNotes: compact(evidence.reviewNotes),
      })),
      invoiceSubmissionProcess: compact(values.invoiceSubmissionProcess),
      purchaseOrderRequired: values.purchaseOrderRequired,
      purchaseOrderRequirements: compact(values.purchaseOrderRequirements),
      vendorCode: compact(values.vendorCode),
      paymentCycleDays: values.paymentCycleDays,
      authorizedSignatory: compact(values.authorizedSignatory),
      escalationContact: compact(values.escalationContact),
      termsApproved: values.termsApproved,
      termsApprovedAt: compact(values.termsApprovedAt),
      notes: compact(values.notes),
    }

    try {
      if (isEdit && clientId) {
        await updateClient(clientId, body)
        toast.success("Client updated")
      } else {
        await createClient(body)
        toast.success("Client created")
      }
      await queryClient.invalidateQueries({ queryKey: clientKeys.all })
      router.push(paths.clients)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to save this client"))
    }
  }

  if (isEdit && clientQuery.isLoading) {
    return (
      <PageContainer>
        <PageHeader title="Edit client" description="Update this hiring company." />
        <LoadingState label="Loading client" />
      </PageContainer>
    )
  }

  if (isEdit && clientQuery.isError) {
    return (
      <PageContainer>
        <PageHeader title="Edit client" description="Update this hiring company." />
        <QueryErrorState
          message={getErrorMessage(clientQuery.error, "Unable to load this client")}
          onRetry={() => clientQuery.refetch()}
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
        title={isEdit ? "Edit client" : "Add client"}
        description="Capture legal, KYC, and contact details for this hiring company."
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
              <Field data-invalid={!!errors.companyName || undefined}>
                <FieldLabel htmlFor="companyName" required>
                  Company name
                </FieldLabel>
                <Input id="companyName" placeholder="Acme Technologies" {...form.register("companyName")} />
                <FieldError errors={[errors.companyName]} />
              </Field>
              <Field data-invalid={!!errors.legalEntityName || undefined}>
                <FieldLabel htmlFor="legalEntityName">Legal entity name</FieldLabel>
                <Input
                  id="legalEntityName"
                  placeholder="Acme Technologies Private Limited"
                  {...form.register("legalEntityName")}
                />
                <FieldError errors={[errors.legalEntityName]} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!errors.industry || undefined}>
                  <FieldLabel htmlFor="industry">Industry</FieldLabel>
                  <Input id="industry" placeholder="Information technology" {...form.register("industry")} />
                  <FieldError errors={[errors.industry]} />
                </Field>
                <Field data-invalid={!!errors.website || undefined}>
                  <FieldLabel htmlFor="website">Website</FieldLabel>
                  <Input id="website" placeholder="https://www.acme.com" {...form.register("website")} />
                  <FieldError errors={[errors.website]} />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!errors.GSTNumber || undefined}>
                  <FieldLabel htmlFor="GSTNumber">GST number</FieldLabel>
                  <Input id="GSTNumber" placeholder="27AAPFU0939F1ZV" {...form.register("GSTNumber")} />
                  <FieldError errors={[errors.GSTNumber]} />
                </Field>
                <Field data-invalid={!!errors.PANNumber || undefined}>
                  <FieldLabel htmlFor="PANNumber">PAN</FieldLabel>
                  <Input id="PANNumber" placeholder="ABCDE1234F" {...form.register("PANNumber")} />
                  <FieldError errors={[errors.PANNumber]} />
                </Field>
              </div>
              <Field data-invalid={!!errors.registeredAddress || undefined}>
                <FieldLabel htmlFor="registeredAddress">Registered address</FieldLabel>
                <Textarea
                  id="registeredAddress"
                  placeholder="Plot 12, MIDC, Andheri East"
                  {...form.register("registeredAddress")}
                />
                <FieldError errors={[errors.registeredAddress]} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field data-invalid={!!errors.city || undefined}>
                  <FieldLabel htmlFor="city">City</FieldLabel>
                  <Input id="city" placeholder="Mumbai" {...form.register("city")} />
                  <FieldError errors={[errors.city]} />
                </Field>
                <Field data-invalid={!!errors.state || undefined}>
                  <FieldLabel htmlFor="state">State</FieldLabel>
                  <Input id="state" placeholder="Maharashtra" {...form.register("state")} />
                  <FieldError errors={[errors.state]} />
                </Field>
                <Field data-invalid={!!errors.country || undefined}>
                  <FieldLabel htmlFor="country">Country</FieldLabel>
                  <Input id="country" placeholder="India" {...form.register("country")} />
                  <FieldError errors={[errors.country]} />
                </Field>
              </div>
              <section className="space-y-3 rounded-xl border p-4">
                <div className="flex items-start justify-between gap-3">
                  <div><h3 className="text-sm font-semibold">KYC evidence</h3><p className="text-sm text-muted-foreground">Add secure links to reviewed business documents. Only HR admins can approve evidence.</p></div>
                  <Button type="button" variant="outline" size="sm" onClick={() => kycEvidence.append({ documentType: "", fileName: "", evidenceUrl: "", status: "PENDING", reviewNotes: "" })}><Plus /> Add document</Button>
                </div>
                {kycEvidence.fields.map((field, index) => (
                  <div key={field.id} className="grid gap-3 rounded-lg bg-muted/30 p-3 sm:grid-cols-2">
                    <input type="hidden" {...form.register(`kycEvidence.${index}.id`)} />
                    <Field><FieldLabel htmlFor={`kyc-type-${index}`}>Document type</FieldLabel><Input id={`kyc-type-${index}`} placeholder="Certificate of incorporation" {...form.register(`kycEvidence.${index}.documentType`)} /></Field>
                    <Field><FieldLabel htmlFor={`kyc-name-${index}`}>File name</FieldLabel><Input id={`kyc-name-${index}`} placeholder="incorporation.pdf" {...form.register(`kycEvidence.${index}.fileName`)} /></Field>
                    <Field className="sm:col-span-2"><FieldLabel htmlFor={`kyc-url-${index}`}>Secure evidence URL</FieldLabel><Input id={`kyc-url-${index}`} type="url" placeholder="https://secure-storage/..." {...form.register(`kycEvidence.${index}.evidenceUrl`)} /></Field>
                    <Field><FieldLabel htmlFor={`kyc-status-${index}`}>Review status</FieldLabel><NativeSelect id={`kyc-status-${index}`} className="w-full min-w-0" {...form.register(`kycEvidence.${index}.status`)}><option value="PENDING">Pending review</option><option value="VERIFIED">Verified</option><option value="REJECTED">Rejected</option></NativeSelect></Field>
                    <Field><FieldLabel htmlFor={`kyc-notes-${index}`}>Review notes</FieldLabel><Input id={`kyc-notes-${index}`} placeholder="Reviewer notes" {...form.register(`kycEvidence.${index}.reviewNotes`)} /></Field>
                    {kycEvidence.fields.length > 1 ? <Button type="button" variant="ghost" size="sm" className="justify-self-end sm:col-span-2" onClick={() => kycEvidence.remove(index)}><Trash2 /> Remove document</Button> : null}
                  </div>
                ))}
              </section>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field>
                  <FieldLabel htmlFor="status">Status</FieldLabel>
                  <NativeSelect id="status" className="w-full min-w-0" {...form.register("status")}>
                    {CLIENT_STATUSES.map((value) => (
                      <option key={value} value={value}>
                        {CLIENT_STATUS_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field>
                  <FieldLabel htmlFor="onboardingStatus">Onboarding</FieldLabel>
                  <NativeSelect
                    id="onboardingStatus"
                    className="w-full min-w-0"
                    {...form.register("onboardingStatus")}
                  >
                    {CLIENT_ONBOARDING_STATUSES.map((value) => (
                      <option key={value} value={value}>
                        {CLIENT_ONBOARDING_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field data-invalid={!!errors.KYCStatus || undefined}>
                  <FieldLabel htmlFor="KYCStatus">KYC</FieldLabel>
                  <NativeSelect id="KYCStatus" className="w-full min-w-0" {...form.register("KYCStatus")}>
                    {CLIENT_KYC_STATUSES.map((value) => (
                      <option key={value} value={value}>
                        {CLIENT_KYC_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                  <FieldError errors={[errors.KYCStatus]} />
                </Field>
              </div>
              <section className="space-y-3 rounded-xl border p-4">
                <h3 className="text-sm font-semibold">Client onboarding checklist</h3>
                <p className="text-sm text-muted-foreground">Complete each item before setting onboarding to complete. Approval is recorded in the audit trail.</p>
                <Field data-invalid={!!errors.invoiceSubmissionProcess || undefined}>
                  <FieldLabel htmlFor="invoiceSubmissionProcess">Invoice submission process</FieldLabel>
                  <Textarea id="invoiceSubmissionProcess" placeholder="Portal/email, required documents, submission window and billing contact" {...form.register("invoiceSubmissionProcess")} />
                  <FieldError errors={[errors.invoiceSubmissionProcess]} />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field data-invalid={!!errors.vendorCode || undefined}><FieldLabel htmlFor="vendorCode">Vendor code</FieldLabel><Input id="vendorCode" {...form.register("vendorCode")} /><FieldError errors={[errors.vendorCode]} /></Field>
                  <Field><FieldLabel htmlFor="paymentCycleDays">Payment cycle (days)</FieldLabel><Input id="paymentCycleDays" type="number" min="0" {...form.register("paymentCycleDays", { valueAsNumber: true })} /></Field>
                  <Field data-invalid={!!errors.authorizedSignatory || undefined}><FieldLabel htmlFor="authorizedSignatory">Authorized signatory</FieldLabel><Input id="authorizedSignatory" {...form.register("authorizedSignatory")} /><FieldError errors={[errors.authorizedSignatory]} /></Field>
                  <Field data-invalid={!!errors.escalationContact || undefined}><FieldLabel htmlFor="escalationContact">Escalation contact</FieldLabel><Input id="escalationContact" placeholder="Name, email, phone" {...form.register("escalationContact")} /><FieldError errors={[errors.escalationContact]} /></Field>
                </div>
                <Field data-invalid={!!errors.purchaseOrderRequirements || undefined}>
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...form.register("purchaseOrderRequired")} /> Client requires a purchase order or vendor code</label>
                  <FieldLabel htmlFor="purchaseOrderRequirements">PO/vendor-code requirements</FieldLabel>
                  <Textarea id="purchaseOrderRequirements" placeholder="Required PO format, vendor registration steps/code, owner and timing" {...form.register("purchaseOrderRequirements")} />
                  <FieldError errors={[errors.purchaseOrderRequirements]} />
                </Field>
                <Field data-invalid={!!errors.termsApproved || undefined}>
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...form.register("termsApproved")} /> KYC and commercial terms have been approved</label>
                  <FieldError errors={[errors.termsApproved]} />
                </Field>
                <Field><FieldLabel htmlFor="termsApprovedAt">Approval date</FieldLabel><Input id="termsApprovedAt" type="date" {...form.register("termsApprovedAt")} /></Field>
              </section>
              <Field data-invalid={!!errors.notes || undefined}>
                <FieldLabel htmlFor="notes">Notes</FieldLabel>
                <Textarea
                  id="notes"
                  placeholder="Hiring volume, preferred roles, or commercial notes"
                  {...form.register("notes")}
                />
                <FieldError errors={[errors.notes]} />
              </Field>
            </FieldGroup>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Contact persons</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    contacts.append({ name: "", designation: "", email: "", phone: "" })
                  }
                >
                  <Plus />
                  Add contact
                </Button>
              </div>
              {contacts.fields.map((field, index) => (
                <div key={field.id} className="grid gap-3 rounded-xl border p-3 sm:grid-cols-2">
                  <Field data-invalid={!!errors.contactPersons?.[index]?.name || undefined}>
                    <FieldLabel>Name</FieldLabel>
                    <Input
                      placeholder="Priya Sharma"
                      {...form.register(`contactPersons.${index}.name`)}
                    />
                    <FieldError errors={[errors.contactPersons?.[index]?.name]} />
                  </Field>
                  <Field data-invalid={!!errors.contactPersons?.[index]?.designation || undefined}>
                    <FieldLabel>Designation</FieldLabel>
                    <Input
                      placeholder="HR Manager"
                      {...form.register(`contactPersons.${index}.designation`)}
                    />
                    <FieldError errors={[errors.contactPersons?.[index]?.designation]} />
                  </Field>
                  <Field data-invalid={!!errors.contactPersons?.[index]?.email || undefined}>
                    <FieldLabel>Email</FieldLabel>
                    <Input
                      type="email"
                      placeholder="priya@acme.com"
                      {...form.register(`contactPersons.${index}.email`)}
                    />
                    <FieldError errors={[errors.contactPersons?.[index]?.email]} />
                  </Field>
                  <div className="flex items-end gap-2">
                    <Field className="flex-1" data-invalid={!!errors.contactPersons?.[index]?.phone || undefined}>
                      <FieldLabel>Phone</FieldLabel>
                      <Input
                        placeholder="+91 98765 43210"
                        {...form.register(`contactPersons.${index}.phone`)}
                      />
                      <FieldError errors={[errors.contactPersons?.[index]?.phone]} />
                    </Field>
                    {contacts.fields.length > 1 ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => contacts.remove(index)}
                      >
                        <Trash2 />
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                nativeButton={false}
                render={<Link href={paths.clients} />}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? <Spinner data-icon="inline-start" /> : null}
                {submitting ? "Saving" : isEdit ? "Save changes" : "Create client"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  )
}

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
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import { Spinner } from "@hr/components/ui/spinner"
import { Textarea } from "@hr/components/ui/textarea"
import { INVOICE_STATUS_LABELS, INVOICE_STATUSES } from "@hr/constants/invoices"
import { paths } from "@hr/constants/paths"
import { GST_SPLIT_MODES, invoiceFormSchema, type InvoiceFormValues } from "@hr/features/invoices/schemas"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { useAppForm } from "@hr/lib/form"
import { getErrorMessage } from "@hr/services/http"
import { clientKeys, listClients } from "@hr/services/clients"
import {
  createInvoice,
  getInvoice,
  invoiceKeys,
  updateInvoice,
  type InvoicePayload,
} from "@hr/services/invoices"
import { joiningKeys, listJoinings } from "@hr/services/joinings"

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

function compact(value?: string) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

export function InvoiceForm({ invoiceId }: { invoiceId?: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const isEdit = Boolean(invoiceId)
  const [formError, setFormError] = useState<string | null>(null)

  const invoiceQuery = useQuery({
    queryKey: invoiceKeys.detail(invoiceId ?? ""),
    queryFn: () => getInvoice(invoiceId!),
    enabled: isEdit,
  })

  const clientsQuery = useQuery({
    queryKey: clientKeys.list({ limit: 50 }),
    queryFn: () => listClients({ limit: 50 }),
  })

  const joiningsQuery = useQuery({
    queryKey: joiningKeys.list({ limit: 50 }),
    queryFn: () => listJoinings({ limit: 50 }),
  })

  const form = useAppForm(invoiceFormSchema, {
    defaultValues: {
      clientId: searchParams.get("clientId") ?? "",
      joiningId: searchParams.get("joiningId") ?? "",
      invoiceDate: todayKey(),
      dueDate: "",
      professionalFee: 0,
      gstRatePercent: 18,
      gstSplitMode: "CGST_SGST" as const,
      amount: 0,
      status: "SENT",
      remarks: "",
    },
  })

  const joiningId = form.watch("joiningId")
  const professionalFee = form.watch("professionalFee")
  const gstRatePercent = form.watch("gstRatePercent")
  const computedGst = Math.round(((Number(professionalFee) || 0) * (Number(gstRatePercent) || 0)) / 100)
  const computedTotal = (Number(professionalFee) || 0) + computedGst

  useEffect(() => {
    if (isEdit || form.getValues("clientId")) return
    const joining = (joiningsQuery.data?.items ?? []).find((item) => item.id === joiningId)
    if (joining?.clientId) form.setValue("clientId", joining.clientId)
  }, [form, isEdit, joiningId, joiningsQuery.data?.items])

  useEffect(() => {
    if (!invoiceQuery.data) return
    const invoice = invoiceQuery.data
    form.reset({
      clientId: invoice.clientId,
      joiningId: invoice.joiningId,
      invoiceDate: invoice.invoiceDate,
      dueDate: invoice.dueDate || "",
      professionalFee: invoice.professionalFee ?? invoice.amount,
      gstRatePercent: invoice.gstRatePercent ?? 0,
      gstSplitMode: (invoice.gstSplitMode as "CGST_SGST" | "IGST" | "NONE") || "CGST_SGST",
      amount: invoice.amount,
      status: invoice.status,
      remarks: invoice.remarks,
    })
  }, [form, invoiceQuery.data])

  async function onSubmit(values: InvoiceFormValues) {
    setFormError(null)
    const gst = Math.round((values.professionalFee * values.gstRatePercent) / 100)
    const body: InvoicePayload = {
      clientId: compact(values.clientId),
      joiningId: compact(values.joiningId),
      invoiceDate: compact(values.invoiceDate),
      dueDate: compact(values.dueDate),
      professionalFee: values.professionalFee,
      gstRatePercent: values.gstRatePercent,
      gstSplitMode: values.gstSplitMode,
      amount: values.amount || values.professionalFee + gst,
      status: values.status,
      remarks: compact(values.remarks) ?? "",
    }

    try {
      if (isEdit && invoiceId) {
        await updateInvoice(invoiceId, body)
        toast.success("Invoice updated")
      } else {
        await createInvoice(body)
        toast.success("Invoice recorded")
      }
      await queryClient.invalidateQueries({ queryKey: invoiceKeys.all })
      router.push(paths.invoices)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to save this invoice"))
    }
  }

  if (isEdit && invoiceQuery.isLoading) {
    return (
      <PageContainer>
        <PageHeader title="Edit invoice" description="Update this invoice." />
        <LoadingState label="Loading invoice" />
      </PageContainer>
    )
  }

  if (isEdit && invoiceQuery.isError) {
    return (
      <PageContainer>
        <PageHeader title="Edit invoice" description="Update this invoice." />
        <QueryErrorState
          message={getErrorMessage(invoiceQuery.error, "Unable to load this invoice")}
          onRetry={() => invoiceQuery.refetch()}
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
        title={isEdit ? "Edit invoice" : "Record invoice"}
        description="Bill a client for a joining. Paid and outstanding amounts update from payments."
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
              <Field data-invalid={!!errors.joiningId || undefined}>
                <FieldLabel htmlFor="joiningId">Joining</FieldLabel>
                <NativeSelect
                  id="joiningId"
                  className="w-full min-w-0"
                  {...form.register("joiningId")}
                >
                  <option value="">No joining linked</option>
                  {(joiningsQuery.data?.items ?? []).map((joining) => (
                    <option key={joining.id} value={joining.id}>
                      {joining.candidate?.name || "Candidate"} ·{" "}
                      {joining.client?.companyName || "Client"}
                    </option>
                  ))}
                </NativeSelect>
              </Field>

              <Field data-invalid={!!errors.clientId || undefined}>
                <FieldLabel htmlFor="clientId">Client</FieldLabel>
                <NativeSelect id="clientId" className="w-full min-w-0" {...form.register("clientId")}>
                  <option value="">Select a client</option>
                  {(clientsQuery.data?.items ?? []).map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.companyName}
                    </option>
                  ))}
                </NativeSelect>
                <FieldDescription>Select a client or a joining.</FieldDescription>
                <FieldError errors={[errors.clientId]} />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!errors.invoiceDate || undefined}>
                  <FieldLabel htmlFor="invoiceDate" required>
                    Invoice date
                  </FieldLabel>
                  <Input id="invoiceDate" type="date" {...form.register("invoiceDate")} />
                  <FieldError errors={[errors.invoiceDate]} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="dueDate">Due date</FieldLabel>
                  <Input id="dueDate" type="date" {...form.register("dueDate")} />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!errors.professionalFee || undefined}>
                  <FieldLabel htmlFor="professionalFee" required>
                    Professional fee
                  </FieldLabel>
                  <Input
                    id="professionalFee"
                    type="number"
                    min={0}
                    step={1}
                    {...form.register("professionalFee", { valueAsNumber: true })}
                  />
                  <FieldError errors={[errors.professionalFee]} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="gstRatePercent">GST %</FieldLabel>
                  <Input
                    id="gstRatePercent"
                    type="number"
                    min={0}
                    max={100}
                    step={1}
                    {...form.register("gstRatePercent", { valueAsNumber: true })}
                  />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="gstSplitMode">GST split</FieldLabel>
                  <NativeSelect
                    id="gstSplitMode"
                    className="w-full min-w-0"
                    {...form.register("gstSplitMode")}
                  >
                    {GST_SPLIT_MODES.map((value) => (
                      <option key={value} value={value}>
                        {value === "CGST_SGST" ? "CGST + SGST" : value}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field>
                  <FieldLabel htmlFor="amount">Total</FieldLabel>
                  <Input id="amount" type="number" readOnly value={computedTotal} />
                  <FieldDescription>
                    GST {computedGst.toLocaleString("en-IN")} · total auto-calculated
                  </FieldDescription>
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="status">Status</FieldLabel>
                <NativeSelect id="status" className="w-full min-w-0" {...form.register("status")}>
                  {INVOICE_STATUSES.map((value) => (
                    <option key={value} value={value}>
                      {INVOICE_STATUS_LABELS[value]}
                    </option>
                  ))}
                </NativeSelect>
              </Field>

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
                render={<Link href={paths.invoices} />}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? <Spinner data-icon="inline-start" /> : null}
                {submitting ? "Saving" : isEdit ? "Save changes" : "Record invoice"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  )
}

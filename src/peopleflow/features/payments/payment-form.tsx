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
  PAYMENT_METHOD_LABELS,
  PAYMENT_METHODS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUSES,
} from "@hr/constants/payments"
import { paths } from "@hr/constants/paths"
import { paymentFormSchema, type PaymentFormValues } from "@hr/features/payments/schemas"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { useAppForm } from "@hr/lib/form"
import { getErrorMessage } from "@hr/services/http"
import { invoiceKeys, listInvoices } from "@hr/services/invoices"
import {
  createPayment,
  getPayment,
  paymentKeys,
  updatePayment,
  type PaymentPayload,
} from "@hr/services/payments"

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

function compact(value?: string) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

export function PaymentForm({ paymentId }: { paymentId?: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const isEdit = Boolean(paymentId)
  const [formError, setFormError] = useState<string | null>(null)

  const paymentQuery = useQuery({
    queryKey: paymentKeys.detail(paymentId ?? ""),
    queryFn: () => getPayment(paymentId!),
    enabled: isEdit,
  })

  const invoicesQuery = useQuery({
    queryKey: invoiceKeys.list({ limit: 50 }),
    queryFn: () => listInvoices({ limit: 50 }),
  })

  const form = useAppForm(paymentFormSchema, {
    defaultValues: {
      invoiceId: searchParams.get("invoiceId") ?? "",
      amount: 0,
      paymentDate: todayKey(),
      paymentMethod: "BANK_TRANSFER",
      transactionReference: "",
      status: "COMPLETED",
      remarks: "",
    },
  })

  useEffect(() => {
    if (!paymentQuery.data) return
    const payment = paymentQuery.data
    form.reset({
      invoiceId: payment.invoiceId,
      amount: payment.amount,
      paymentDate: payment.paymentDate,
      paymentMethod: payment.paymentMethod,
      transactionReference: payment.transactionReference,
      status: payment.status,
      remarks: payment.remarks,
    })
  }, [form, paymentQuery.data])

  async function onSubmit(values: PaymentFormValues) {
    setFormError(null)
    const body: PaymentPayload = {
      invoiceId: values.invoiceId,
      amount: values.amount,
      paymentDate: compact(values.paymentDate),
      paymentMethod: values.paymentMethod,
      transactionReference: compact(values.transactionReference) ?? "",
      status: values.status,
      remarks: compact(values.remarks) ?? "",
    }

    try {
      if (isEdit && paymentId) {
        await updatePayment(paymentId, body)
        toast.success("Payment updated")
      } else {
        await createPayment(body)
        toast.success("Payment recorded")
      }
      await queryClient.invalidateQueries({ queryKey: paymentKeys.all })
      await queryClient.invalidateQueries({ queryKey: invoiceKeys.all })
      router.push(paths.payments)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to save this payment"))
    }
  }

  if (isEdit && paymentQuery.isLoading) {
    return (
      <PageContainer>
        <PageHeader title="Edit payment" description="Update this invoice payment." />
        <LoadingState label="Loading payment" />
      </PageContainer>
    )
  }

  if (isEdit && paymentQuery.isError) {
    return (
      <PageContainer>
        <PageHeader title="Edit payment" description="Update this invoice payment." />
        <QueryErrorState
          message={getErrorMessage(paymentQuery.error, "Unable to load this payment")}
          onRetry={() => paymentQuery.refetch()}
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
        title={isEdit ? "Edit payment" : "Record payment"}
        description="Completed payments update the invoice paid and outstanding amounts."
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
              <Field data-invalid={!!errors.invoiceId || undefined}>
                <FieldLabel htmlFor="invoiceId" required>
                  Invoice
                </FieldLabel>
                <NativeSelect
                  id="invoiceId"
                  className="w-full min-w-0"
                  {...form.register("invoiceId")}
                >
                  <option value="">Select an invoice</option>
                  {(invoicesQuery.data?.items ?? []).map((invoice) => (
                    <option key={invoice.id} value={invoice.id}>
                      {invoice.invoiceNumber} · {invoice.client?.companyName || "Client"}
                    </option>
                  ))}
                </NativeSelect>
                <FieldError errors={[errors.invoiceId]} />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!errors.amount || undefined}>
                  <FieldLabel htmlFor="amount" required>
                    Amount
                  </FieldLabel>
                  <Input
                    id="amount"
                    type="number"
                    min={1}
                    step={1}
                    {...form.register("amount", { valueAsNumber: true })}
                  />
                  <FieldError errors={[errors.amount]} />
                </Field>
                <Field data-invalid={!!errors.paymentDate || undefined}>
                  <FieldLabel htmlFor="paymentDate" required>
                    Payment date
                  </FieldLabel>
                  <Input id="paymentDate" type="date" {...form.register("paymentDate")} />
                  <FieldError errors={[errors.paymentDate]} />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="paymentMethod">Method</FieldLabel>
                  <NativeSelect
                    id="paymentMethod"
                    className="w-full min-w-0"
                    {...form.register("paymentMethod")}
                  >
                    {PAYMENT_METHODS.map((value) => (
                      <option key={value} value={value}>
                        {PAYMENT_METHOD_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field>
                  <FieldLabel htmlFor="status">Status</FieldLabel>
                  <NativeSelect id="status" className="w-full min-w-0" {...form.register("status")}>
                    {PAYMENT_STATUSES.map((value) => (
                      <option key={value} value={value}>
                        {PAYMENT_STATUS_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="transactionReference">Transaction reference</FieldLabel>
                <Input id="transactionReference" {...form.register("transactionReference")} />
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
                render={<Link href={paths.payments} />}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? <Spinner data-icon="inline-start" /> : null}
                {submitting ? "Saving" : isEdit ? "Save changes" : "Record payment"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  )
}

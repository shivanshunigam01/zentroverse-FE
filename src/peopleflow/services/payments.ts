import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type { PaymentMethod, PaymentStatus } from "@hr/constants/payments"
import type { Paginated } from "@hr/types/organization"
import type { InvoicePayment, PaymentListQuery } from "@hr/types/payments"

export const paymentKeys = {
  all: ["payments"] as const,
  list: (query: PaymentListQuery) => ["payments", query] as const,
  detail: (id: string) => ["payment", id] as const,
}

export type PaymentPayload = {
  invoiceId: string
  amount: number
  paymentDate?: string
  paymentMethod?: PaymentMethod
  transactionReference?: string
  status?: PaymentStatus
  remarks?: string
}

export async function listPayments(query: PaymentListQuery = {}) {
  return apiClient<Paginated<InvoicePayment>>(`/payments${toQueryString(query)}`)
}

export async function getPayment(id: string) {
  const data = await apiClient<{ payment: InvoicePayment }>(`/payments/${id}`)
  return data.payment
}

export async function createPayment(body: PaymentPayload) {
  const data = await apiClient<{ payment: InvoicePayment }>("/payments", {
    method: "POST",
    body,
  })
  return data.payment
}

export async function updatePayment(id: string, body: Partial<PaymentPayload>) {
  const data = await apiClient<{ payment: InvoicePayment }>(`/payments/${id}`, {
    method: "PATCH",
    body,
  })
  return data.payment
}

export async function deletePayment(id: string) {
  await apiClient<undefined>(`/payments/${id}`, { method: "DELETE" })
}

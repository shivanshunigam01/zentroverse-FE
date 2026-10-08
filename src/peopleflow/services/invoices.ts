import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type { InvoiceStatus } from "@hr/constants/invoices"
import type { Paginated } from "@hr/types/organization"
import type { Invoice, InvoiceListQuery } from "@hr/types/invoices"

export const invoiceKeys = {
  all: ["invoices"] as const,
  list: (query: InvoiceListQuery) => ["invoices", query] as const,
  detail: (id: string) => ["invoice", id] as const,
}

export type InvoicePayload = {
  clientId?: string
  joiningId?: string
  invoiceDate?: string
  dueDate?: string
  professionalFee?: number
  gstRatePercent?: number
  gstSplitMode?: string
  amount?: number
  status?: InvoiceStatus
  remarks?: string
}

export async function listInvoices(query: InvoiceListQuery = {}) {
  return apiClient<Paginated<Invoice>>(`/invoices${toQueryString(query)}`)
}

export async function getInvoice(id: string) {
  const data = await apiClient<{ invoice: Invoice }>(`/invoices/${id}`)
  return data.invoice
}

export async function createInvoice(body: InvoicePayload) {
  const data = await apiClient<{ invoice: Invoice }>("/invoices", {
    method: "POST",
    body,
  })
  return data.invoice
}

export async function updateInvoice(id: string, body: Partial<InvoicePayload>) {
  const data = await apiClient<{ invoice: Invoice }>(`/invoices/${id}`, {
    method: "PATCH",
    body,
  })
  return data.invoice
}

export async function deleteInvoice(id: string) {
  await apiClient<undefined>(`/invoices/${id}`, { method: "DELETE" })
}

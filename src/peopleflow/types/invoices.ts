import type { InvoiceStatus } from "@hr/constants/invoices"

export type InvoiceClientRef = {
  id: string
  companyName: string
}

export type InvoiceJoiningRef = {
  id: string
  joiningDate: string
  status: string
}

export type Invoice = {
  id: string
  organizationId: string
  clientId: string
  client: InvoiceClientRef | null
  joiningId: string
  joining: InvoiceJoiningRef | null
  invoiceNumber: string
  invoiceDate: string
  dueDate: string
  professionalFee: number
  gstRatePercent: number | null
  gstSplitMode: string
  gstAmount: number
  amount: number
  paidAmount: number
  outstandingAmount: number
  status: InvoiceStatus
  statusLabel: string
  remarks: string
  createdAt: string
  updatedAt: string
}

export type InvoiceListQuery = {
  search?: string
  clientId?: string
  joiningId?: string
  status?: InvoiceStatus
  page?: number
  limit?: number
}

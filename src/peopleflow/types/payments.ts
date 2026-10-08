import type { PaymentMethod, PaymentStatus } from "@hr/constants/payments"

export type PaymentInvoiceRef = {
  id: string
  invoiceNumber: string
  amount: number
  paidAmount: number
  outstandingAmount: number
  status: string
}

export type InvoicePayment = {
  id: string
  organizationId: string
  invoiceId: string
  invoice: PaymentInvoiceRef | null
  amount: number
  paymentDate: string
  paymentMethod: PaymentMethod
  paymentMethodLabel: string
  transactionReference: string
  status: PaymentStatus
  statusLabel: string
  remarks: string
  createdAt: string
  updatedAt: string
}

export type PaymentListQuery = {
  search?: string
  invoiceId?: string
  status?: PaymentStatus
  paymentMethod?: PaymentMethod
  page?: number
  limit?: number
}

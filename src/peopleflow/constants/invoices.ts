export const INVOICE_STATUSES = [
  "DRAFT",
  "SENT",
  "ISSUED",
  "PARTIALLY_PAID",
  "PAID",
  "OVERDUE",
  "CANCELLED",
] as const

export type InvoiceStatus = (typeof INVOICE_STATUSES)[number]

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  DRAFT: "Draft",
  SENT: "Sent",
  ISSUED: "Issued",
  PARTIALLY_PAID: "Partially paid",
  PAID: "Paid",
  OVERDUE: "Overdue",
  CANCELLED: "Cancelled",
}

export const GST_SPLIT_MODES = ["CGST_SGST", "IGST", "NONE"] as const
export type GstSplitMode = (typeof GST_SPLIT_MODES)[number]

export function invoiceStatusTone(status: InvoiceStatus) {
  if (status === "PAID") return "success" as const
  if (status === "PARTIALLY_PAID" || status === "OVERDUE") return "warning" as const
  if (status === "SENT" || status === "ISSUED") return "brand" as const
  if (status === "CANCELLED") return "danger" as const
  return "muted" as const
}

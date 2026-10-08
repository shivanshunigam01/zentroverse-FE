export const AGREEMENT_FEE_TYPES = ["FIXED", "PERCENTAGE"] as const
export type AgreementFeeType = (typeof AGREEMENT_FEE_TYPES)[number]

export const AGREEMENT_STATUSES = ["DRAFT", "ACTIVE", "EXPIRED", "TERMINATED"] as const
export type AgreementStatus = (typeof AGREEMENT_STATUSES)[number]

export const AGREEMENT_FEE_TYPE_LABELS: Record<AgreementFeeType, string> = {
  FIXED: "Fixed fee",
  PERCENTAGE: "Percentage of CTC",
}

export const AGREEMENT_STATUS_LABELS: Record<AgreementStatus, string> = {
  DRAFT: "Draft",
  ACTIVE: "Active",
  EXPIRED: "Expired",
  TERMINATED: "Terminated",
}

export const DEFAULT_PAYMENT_TERMS_DAYS = 15
export const DEFAULT_OWNERSHIP_PERIOD_MONTHS = 12
export const DEFAULT_DUPLICATE_NOTIFICATION_DAYS = 3
export const DEFAULT_REPLACEMENT_PERIOD_DAYS = 90
export const DEFAULT_GST_RATE_PERCENT = 18

export const GST_SPLIT_MODES = ["CGST_SGST", "IGST", "NONE"] as const
export type GstSplitMode = (typeof GST_SPLIT_MODES)[number]

export function agreementStatusTone(status: AgreementStatus) {
  if (status === "ACTIVE") return "success" as const
  if (status === "DRAFT") return "brand" as const
  if (status === "EXPIRED") return "warning" as const
  return "muted" as const
}

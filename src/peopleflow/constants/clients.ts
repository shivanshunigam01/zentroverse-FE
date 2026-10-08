export const CLIENT_STATUSES = ["LEAD", "ACTIVE", "INACTIVE", "CLOSED"] as const
export type ClientStatus = (typeof CLIENT_STATUSES)[number]

export const CLIENT_ONBOARDING_STATUSES = ["PENDING", "COMPLETED", "REJECTED"] as const
export type ClientOnboardingStatus = (typeof CLIENT_ONBOARDING_STATUSES)[number]

export const CLIENT_KYC_STATUSES = ["PENDING", "VERIFIED", "REJECTED"] as const
export type ClientKycStatus = (typeof CLIENT_KYC_STATUSES)[number]

export const CLIENT_STATUS_LABELS: Record<ClientStatus, string> = {
  LEAD: "Lead",
  ACTIVE: "Active",
  INACTIVE: "Inactive",
  CLOSED: "Closed",
}

export const CLIENT_ONBOARDING_LABELS: Record<ClientOnboardingStatus, string> = {
  PENDING: "Pending",
  COMPLETED: "Completed",
  REJECTED: "Rejected",
}

export const CLIENT_KYC_LABELS: Record<ClientKycStatus, string> = {
  PENDING: "Pending",
  VERIFIED: "Verified",
  REJECTED: "Rejected",
}

export function clientStatusTone(status: ClientStatus) {
  if (status === "ACTIVE") return "success" as const
  if (status === "LEAD") return "brand" as const
  if (status === "INACTIVE") return "warning" as const
  return "muted" as const
}

export function clientKycTone(status: ClientKycStatus) {
  if (status === "VERIFIED") return "success" as const
  if (status === "REJECTED") return "danger" as const
  return "warning" as const
}

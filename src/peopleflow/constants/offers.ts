export const OFFER_STATUSES = [
  "DRAFT",
  "SENT",
  "ACCEPTED",
  "REJECTED",
  "WITHDRAWN",
  "EXPIRED",
] as const

export type OfferStatus = (typeof OFFER_STATUSES)[number]

export const OFFER_STATUS_LABELS: Record<OfferStatus, string> = {
  DRAFT: "Draft",
  SENT: "Sent",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn",
  EXPIRED: "Expired",
}

export function offerStatusTone(status: OfferStatus) {
  if (status === "ACCEPTED") return "success" as const
  if (status === "SENT") return "brand" as const
  if (status === "DRAFT") return "muted" as const
  if (status === "EXPIRED" || status === "WITHDRAWN") return "warning" as const
  return "danger" as const
}

export const JOINING_STATUSES = ["PENDING", "JOINED", "NO_SHOW", "WITHDRAWN"] as const

export type JoiningStatus = (typeof JOINING_STATUSES)[number]

export const JOINING_STATUS_LABELS: Record<JoiningStatus, string> = {
  PENDING: "Pending",
  JOINED: "Joined",
  NO_SHOW: "No show",
  WITHDRAWN: "Withdrawn",
}

export function joiningStatusTone(status: JoiningStatus) {
  if (status === "JOINED") return "success" as const
  if (status === "PENDING") return "muted" as const
  if (status === "WITHDRAWN") return "warning" as const
  return "danger" as const
}

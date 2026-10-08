export const JOINING_CONFIRMATION_STATUSES = [
  "EXPECTED",
  "CONFIRMED",
  "JOINED",
  "NO_SHOW",
  "WITHDRAWN",
] as const

export type JoiningConfirmationStatus = (typeof JOINING_CONFIRMATION_STATUSES)[number]

export const JOINING_CONFIRMATION_STATUS_LABELS: Record<JoiningConfirmationStatus, string> = {
  EXPECTED: "Expected",
  CONFIRMED: "Confirmed",
  JOINED: "Joined",
  NO_SHOW: "No show",
  WITHDRAWN: "Withdrawn",
}

export function joiningConfirmationStatusTone(status: JoiningConfirmationStatus) {
  if (status === "JOINED") return "success" as const
  if (status === "CONFIRMED") return "brand" as const
  if (status === "EXPECTED") return "muted" as const
  if (status === "NO_SHOW") return "danger" as const
  return "warning" as const
}

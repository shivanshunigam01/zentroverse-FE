export const GUARANTEE_MILESTONE_STATUSES = [
  "PENDING",
  "COMPLETED",
  "AT_RISK",
  "FAILED",
] as const

export type GuaranteeMilestoneStatus = (typeof GUARANTEE_MILESTONE_STATUSES)[number]

export const GUARANTEE_MILESTONE_STATUS_LABELS: Record<GuaranteeMilestoneStatus, string> = {
  PENDING: "Pending",
  COMPLETED: "Completed",
  AT_RISK: "At risk",
  FAILED: "Failed",
}

export function guaranteeMilestoneTone(status: GuaranteeMilestoneStatus) {
  if (status === "COMPLETED") return "success" as const
  if (status === "AT_RISK") return "warning" as const
  if (status === "FAILED") return "danger" as const
  return "muted" as const
}

export const RETENTION_STATUSES = [
  "IN_PROGRESS",
  "ON_TRACK",
  "AT_RISK",
  "RETAINED",
  "REPLACED",
  "DROPPED",
] as const

export type RetentionStatus = (typeof RETENTION_STATUSES)[number]

export const RETENTION_STATUS_LABELS: Record<RetentionStatus, string> = {
  IN_PROGRESS: "In progress",
  ON_TRACK: "On track",
  AT_RISK: "At risk",
  RETAINED: "Retained",
  REPLACED: "Replaced",
  DROPPED: "Dropped",
}

export function retentionStatusTone(status: RetentionStatus) {
  if (status === "RETAINED" || status === "ON_TRACK") return "success" as const
  if (status === "IN_PROGRESS") return "brand" as const
  if (status === "AT_RISK") return "warning" as const
  return "danger" as const
}

import type { LeaveRequestStatus } from "@hr/types/leave"

export const LEAVE_REQUEST_STATUSES = [
  "pending",
  "approved",
  "rejected",
  "cancelled",
] as const satisfies readonly LeaveRequestStatus[]

export const LEAVE_STATUS_LABELS: Record<LeaveRequestStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  cancelled: "Cancelled",
}

export function leaveStatusTone(status: LeaveRequestStatus) {
  if (status === "approved") return "success" as const
  if (status === "pending") return "warning" as const
  if (status === "rejected") return "danger" as const
  return "muted" as const
}

export function leaveTypeTone(name: string) {
  const key = name.toLowerCase()
  if (key.includes("sick")) return "warning" as const
  if (key.includes("annual")) return "brand" as const
  if (key.includes("parent")) return "success" as const
  if (key.includes("comp")) return "warning" as const
  return "muted" as const
}

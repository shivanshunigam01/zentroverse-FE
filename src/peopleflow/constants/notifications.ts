import type { NotificationType } from "@hr/types/notifications"

export const NOTIFICATION_TYPES = [
  "leave",
  "attendance",
  "announcement",
  "document",
  "payroll",
  "recruitment",
  "system",
] as const satisfies readonly NotificationType[]

export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
  leave: "Leave",
  attendance: "Attendance",
  announcement: "Announcement",
  document: "Document",
  payroll: "Payroll",
  recruitment: "Recruitment",
  system: "System",
}

export function notificationTypeTone(type: NotificationType) {
  if (type === "leave") return "brand" as const
  if (type === "attendance") return "warning" as const
  if (type === "announcement") return "success" as const
  if (type === "document") return "danger" as const
  if (type === "payroll") return "success" as const
  if (type === "recruitment") return "brand" as const
  return "muted" as const
}

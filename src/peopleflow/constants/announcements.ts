import type { UserRole } from "@hr/types/auth"
import type {
  AnnouncementCategory,
  AnnouncementPriority,
  AnnouncementVisibility,
} from "@hr/types/announcements"

export const ANNOUNCEMENT_CATEGORIES = [
  "general",
  "event",
  "policy",
  "important",
  "celebration",
] as const satisfies readonly AnnouncementCategory[]

export const ANNOUNCEMENT_PRIORITIES = [
  "normal",
  "high",
  "urgent",
] as const satisfies readonly AnnouncementPriority[]

export const ANNOUNCEMENT_VISIBILITIES = [
  "live",
  "draft",
  "scheduled",
  "expired",
] as const satisfies readonly AnnouncementVisibility[]

export const ANNOUNCEMENT_CATEGORY_LABELS: Record<AnnouncementCategory, string> = {
  general: "General",
  event: "Event",
  policy: "Policy",
  important: "Important",
  celebration: "Celebration",
}

export const ANNOUNCEMENT_PRIORITY_LABELS: Record<AnnouncementPriority, string> = {
  normal: "Normal",
  high: "High",
  urgent: "Urgent",
}

export const ANNOUNCEMENT_VISIBILITY_LABELS: Record<AnnouncementVisibility, string> = {
  live: "Live",
  draft: "Draft",
  scheduled: "Scheduled",
  expired: "Expired",
}

export const ANNOUNCEMENT_AUDIENCE_ROLES = ["HR_ADMIN", "MANAGER", "EMPLOYEE"] as const satisfies readonly UserRole[]

export function announcementCategoryTone(category: AnnouncementCategory) {
  if (category === "important") return "danger" as const
  if (category === "event") return "brand" as const
  if (category === "policy") return "warning" as const
  if (category === "celebration") return "success" as const
  return "muted" as const
}

export function announcementPriorityTone(priority: AnnouncementPriority) {
  if (priority === "urgent") return "danger" as const
  if (priority === "high") return "warning" as const
  return "muted" as const
}

export function announcementVisibilityTone(visibility: AnnouncementVisibility) {
  if (visibility === "live") return "success" as const
  if (visibility === "scheduled") return "brand" as const
  if (visibility === "expired") return "muted" as const
  return "warning" as const
}

import {
  CalendarCheck,
  FileText,
  Megaphone,
  BriefcaseBusiness,
  Shield,
  Umbrella,
  Wallet,
  type LucideIcon,
} from "lucide-react"

import type { NotificationType } from "@hr/types/notifications"
import { HR_BASE, paths } from "@hr/constants/paths"

export const NOTIFICATION_TYPE_ICONS: Record<NotificationType, LucideIcon> = {
  leave: Umbrella,
  attendance: CalendarCheck,
  announcement: Megaphone,
  document: FileText,
  payroll: Wallet,
  recruitment: BriefcaseBusiness,
  system: Shield,
}

export function notificationHref(link?: string | null) {
  const value = link?.trim()
  if (!value) return paths.notifications

  // Keep absolute destinations intact; prefix backend relative paths with the PeopleFlow mount.
  if (/^(https?:)?\/\//i.test(value) || value.startsWith("#")) return value

  const path = value.startsWith("/") ? value : `/${value}`
  return path === HR_BASE || path.startsWith(`${HR_BASE}/`) ? path : `${HR_BASE}${path}`
}

export function relativeNotificationTime(iso: string, now = new Date()) {
  const from = new Date(iso)
  if (Number.isNaN(from.getTime())) return ""
  const minutes = Math.max(0, Math.round((now.getTime() - from.getTime()) / 60_000))
  if (minutes < 1) return "Just now"
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days === 1) return "Yesterday"
  if (days < 7) return `${days}d ago`
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(from)
}

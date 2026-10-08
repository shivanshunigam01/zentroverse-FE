import {
  CalendarCheck,
  FileText,
  Megaphone,
  Shield,
  Umbrella,
  Wallet,
  type LucideIcon,
} from "lucide-react"

import type { NotificationType } from "@hr/types/notifications"

export const NOTIFICATION_TYPE_ICONS: Record<NotificationType, LucideIcon> = {
  leave: Umbrella,
  attendance: CalendarCheck,
  announcement: Megaphone,
  document: FileText,
  payroll: Wallet,
  system: Shield,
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

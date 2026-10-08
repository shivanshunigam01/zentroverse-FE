import {
  AlertTriangle,
  Calendar,
  Megaphone,
  PartyPopper,
  ScrollText,
  type LucideIcon,
} from "lucide-react"

import type { AnnouncementCategory } from "@hr/types/announcements"

export const ANNOUNCEMENT_CATEGORY_ICONS: Record<AnnouncementCategory, LucideIcon> = {
  general: Megaphone,
  event: Calendar,
  policy: ScrollText,
  important: AlertTriangle,
  celebration: PartyPopper,
}

export const ANNOUNCEMENT_CATEGORY_TINT: Record<AnnouncementCategory, string> = {
  general: "bg-muted text-foreground",
  event: "bg-navy/10 text-foreground",
  policy: "bg-warning/20 text-warning-foreground",
  important: "bg-coral/15 text-foreground",
  celebration: "bg-success/15 text-foreground",
}

export const ANNOUNCEMENT_CATEGORY_SURFACE: Record<AnnouncementCategory, string> = {
  general: "from-muted/80 to-card",
  event: "from-navy/8 to-card",
  policy: "from-warning/16 to-card",
  important: "from-coral/14 to-card",
  celebration: "from-success/12 to-card",
}

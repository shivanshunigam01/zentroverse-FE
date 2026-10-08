import type { LucideIcon } from "lucide-react"

import type { Permission } from "@hr/constants/permissions"

export type NavItem = {
  title: string
  href: string
  icon: LucideIcon
  description?: string
  permissions?: Permission[]
  excludePermissions?: Permission[]
}

export type NavGroup = {
  title: string
  items: NavItem[]
}

export type NavSection = {
  title: string
  /** When true, the whole section is one expandable row (e.g. Recruitment). */
  collapsible?: boolean
  icon?: LucideIcon
  items?: NavItem[]
  groups?: NavGroup[]
}

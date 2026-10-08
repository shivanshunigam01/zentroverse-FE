import { type LucideIcon } from "lucide-react"

import { type Permission } from "@hr/constants/permissions"

export const modulePages: Record<
  string,
  {
    title: string
    description: string
    icon: LucideIcon
    manageAction?: {
      label: string
      permission: Permission
    }
  }
> = {}

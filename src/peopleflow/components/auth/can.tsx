"use client"

import type { ReactNode } from "react"

import type { Permission } from "@hr/constants/permissions"
import { useAccess } from "@hr/hooks/use-access"

type CanProps = {
  permission?: Permission
  anyOf?: readonly Permission[]
  allOf?: readonly Permission[]
  fallback?: ReactNode
  children: ReactNode
}

export function Can({
  permission,
  anyOf,
  allOf,
  fallback = null,
  children,
}: CanProps) {
  const { can, canAny, canAll } = useAccess()

  const allowed =
    (permission ? can(permission) : true) &&
    (anyOf ? canAny(anyOf) : true) &&
    (allOf ? canAll(allOf) : true)

  if (!allowed) {
    return fallback
  }

  return children
}

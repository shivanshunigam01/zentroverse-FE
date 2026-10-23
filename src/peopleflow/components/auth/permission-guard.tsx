"use client"

import type { ReactNode } from "react"
import { usePathname } from "next/navigation"

import { ForbiddenState } from "@hr/components/auth/forbidden-state"
import { useAccess } from "@hr/hooks/use-access"

export function PermissionGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { canAccessPath } = useAccess()

  if (!canAccessPath(pathname)) {
    return <ForbiddenState />
  }

  return children
}

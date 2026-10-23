"use client"

import { useMemo } from "react"

import {
  canAccessPath,
  hasAllPermissions,
  hasAnyPermission,
  hasPermission,
  resolvePermissions,
} from "@hr/lib/access"
import type { Permission } from "@hr/constants/permissions"
import { useAuthStore } from "@hr/store/auth-store"

export function useAccess() {
  const user = useAuthStore((state) => state.user)

  return useMemo(() => {
    const permissions = resolvePermissions(user)

    return {
      user,
      role: user?.role ?? null,
      permissions,
      can: (permission: Permission) => hasPermission(user, permission),
      canAny: (required: readonly Permission[]) => hasAnyPermission(user, required),
      canAll: (required: readonly Permission[]) => hasAllPermissions(user, required),
      canAccessPath: (pathname: string) => canAccessPath(user, pathname),
    }
  }, [user])
}

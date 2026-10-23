"use client"

import { useRouter } from "next/navigation"

import { paths } from "@hr/constants/paths"
import { logoutRequest } from "@hr/services/auth"
import { useAuthStore } from "@hr/store/auth-store"

export function useSignOut() {
  const router = useRouter()
  const clearSession = useAuthStore((state) => state.clearSession)

  return async () => {
    try {
      await logoutRequest()
    } catch {
      // Local session still needs to be cleared if the API call fails.
    } finally {
      clearSession()
      router.replace(paths.login)
    }
  }
}

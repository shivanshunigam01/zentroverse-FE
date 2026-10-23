"use client"

import { useEffect } from "react"

import { isJwtExpired } from "@hr/lib/auth-storage"
import { getCurrentUserRequest, refreshSessionRequest } from "@hr/services/auth"
import { isApiError } from "@hr/services/http"
import { useAuthStore } from "@hr/store/auth-store"

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const setSession = useAuthStore((state) => state.setSession)
  const clearSession = useAuthStore((state) => state.clearSession)
  const setStatus = useAuthStore((state) => state.setStatus)
  const hydrateFromStorage = useAuthStore((state) => state.hydrateFromStorage)

  useEffect(() => {
    let cancelled = false

    async function bootstrap() {
      const stored = hydrateFromStorage()
      if (!stored) {
        setStatus("unauthenticated")
        return
      }

      setStatus("loading")

      async function restoreFromRefresh() {
        const session = await refreshSessionRequest()
        if (!cancelled) {
          setSession(session)
        }
      }

      if (stored?.accessToken && !isJwtExpired(stored.accessToken)) {
        try {
          const user = await getCurrentUserRequest()
          if (cancelled) {
            return
          }
          setSession({
            accessToken: useAuthStore.getState().accessToken ?? stored.accessToken,
            refreshToken: useAuthStore.getState().refreshToken,
            user,
          })
          return
        } catch (error) {
          if (cancelled) {
            return
          }

          if (!isApiError(error) || error.status !== 401) {
            setSession(stored)
            return
          }
        }
      }

      try {
        await restoreFromRefresh()
      } catch (error) {
        if (cancelled) {
          return
        }

        if (!isApiError(error) || error.status !== 401) {
          console.error("Failed to restore session", error)
        }

        if (useAuthStore.getState().status === "authenticated") {
          return
        }

        clearSession()
      }
    }

    void bootstrap()

    return () => {
      cancelled = true
    }
  }, [clearSession, hydrateFromStorage, setSession, setStatus])

  return children
}

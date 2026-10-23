"use client"

import type { ReactNode } from "react"
import { useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"

import { LoadingState } from "@hr/components/shared/loading-state"
import { paths } from "@hr/constants/paths"
import { safeRedirectPath } from "@hr/lib/safe-redirect"
import { useAuthStore } from "@hr/store/auth-store"

export function GuestGuard({ children }: { children: ReactNode }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const status = useAuthStore((state) => state.status)

  useEffect(() => {
    if (status !== "authenticated") {
      return
    }

    router.replace(safeRedirectPath(searchParams.get("next"), paths.dashboard))
  }, [router, searchParams, status])

  if (status === "unauthenticated") {
    return children
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-4">
      <LoadingState
        label={status === "authenticated" ? "Redirecting" : "Checking your session"}
        description={
          status === "authenticated"
            ? "You are already signed in."
            : "Restoring your PeopleFlow workspace."
        }
        className="w-full max-w-md border-0 shadow-none"
      />
    </div>
  )
}

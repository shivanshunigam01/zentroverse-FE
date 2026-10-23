"use client"

import type { ReactNode } from "react"
import { useEffect } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import { LoadingState } from "@hr/components/shared/loading-state"
import { paths } from "@hr/constants/paths"
import { useAuthStore } from "@hr/store/auth-store"

export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const status = useAuthStore((state) => state.status)

  useEffect(() => {
    if (status !== "unauthenticated") {
      return
    }

    const next = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ""}`
    const loginPath =
      next && next !== paths.dashboard && next !== "/"
        ? `${paths.login}?next=${encodeURIComponent(next)}`
        : paths.login

    router.replace(loginPath)
  }, [pathname, router, searchParams, status])

  if (status === "authenticated") {
    return children
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-4">
      <LoadingState
        label={status === "unauthenticated" ? "Redirecting" : "Checking your session"}
        description={
          status === "unauthenticated"
            ? "Taking you to sign in."
            : "Restoring your PeopleFlow workspace."
        }
        className="w-full max-w-md border-0 shadow-none"
      />
    </div>
  )
}

"use client"

import { useAuthStore } from "@hr/store/auth-store"
import { useMounted } from "@hr/hooks/use-mounted"
import { firstName, formatDashboardDate, getGreeting } from "@hr/lib/greeting"

export function DashboardHeader() {
  const mounted = useMounted()
  const user = useAuthStore((state) => state.user)
  const now = mounted ? new Date() : null
  const greeting = now ? getGreeting(now) : "Good morning"
  const dateLabel = now ? formatDashboardDate(now) : "Today"
  const name = firstName(user?.name ?? "there")

  return (
    <header className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl space-y-2">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          {greeting}, {name}{" "}
          <span aria-hidden>👋</span>
        </h1>
        <p className="text-sm leading-6 text-muted-foreground sm:text-[15px]">
          Here&apos;s what&apos;s happening across your organization today.
        </p>
      </div>
      <p className="text-sm text-muted-foreground sm:text-right">
        <time dateTime={now?.toISOString()}>{dateLabel}</time>
      </p>
    </header>
  )
}

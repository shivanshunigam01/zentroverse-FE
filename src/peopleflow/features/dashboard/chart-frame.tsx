"use client"

import type { ReactNode } from "react"
import { ResponsiveContainer, Tooltip } from "recharts"

import { Skeleton } from "@hr/components/ui/skeleton"
import { useMounted } from "@hr/hooks/use-mounted"
import { cn } from "@hr/lib/utils"

type ChartFrameProps = {
  children: ReactNode
  height?: number
  className?: string
}

export function ChartFrame({ children, height = 240, className }: ChartFrameProps) {
  const mounted = useMounted()

  if (!mounted) {
    return <Skeleton className="w-full rounded-lg" style={{ height }} />
  }

  return (
    <div className={cn("w-full", className)} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        {children}
      </ResponsiveContainer>
    </div>
  )
}

type ChartTooltipPayload = {
  name?: string
  value?: number | string
  color?: string
}

export function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: ChartTooltipPayload[]
  label?: string | number
}) {
  if (!active || !payload?.length) {
    return null
  }

  return (
    <div className="rounded-lg bg-popover px-3 py-2 text-xs shadow-[var(--shadow-overlay)] ring-1 ring-border">
      {label ? (
        <p className="mb-1.5 font-heading font-medium text-foreground">{label}</p>
      ) : null}
      <div className="space-y-1">
        {payload.map((item) => (
          <p key={String(item.name)} className="flex items-center gap-2 text-muted-foreground">
            <span
              className="size-1.5 rounded-full"
              style={{ background: item.color }}
            />
            <span className="capitalize">{item.name}</span>
            <span className="font-number ml-auto text-foreground">{item.value}</span>
          </p>
        ))}
      </div>
    </div>
  )
}

export function chartAxisTick() {
  return {
    fill: "var(--muted-foreground)",
    fontSize: 11,
    fontFamily: "var(--font-dm-sans), sans-serif",
  }
}

export { Tooltip }

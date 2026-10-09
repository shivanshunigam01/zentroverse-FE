import type { LucideIcon } from "lucide-react"

import { Card, CardContent } from "@hr/components/ui/card"
import { cn } from "@hr/lib/utils"

type StatCardProps = {
  label: string
  value: string
  hint?: string
  icon?: LucideIcon
  className?: string
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  className,
}: StatCardProps) {
  return (
    <Card className={cn("min-w-0", className)}>
      <CardContent className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1.5">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {label}
          </p>
          <p className="font-number text-2xl font-semibold">
            {value}
          </p>
          {hint ? (
            <p className="text-xs text-muted-foreground">{hint}</p>
          ) : null}
        </div>
        {Icon ? (
          <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-foreground">
            <Icon className="size-4" />
          </span>
        ) : null}
      </CardContent>
    </Card>
  )
}

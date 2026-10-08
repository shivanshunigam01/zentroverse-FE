import { Badge } from "@hr/components/ui/badge"
import { cn } from "@hr/lib/utils"

const toneMap = {
  default: "default",
  brand: "brand",
  success: "success",
  warning: "warning",
  danger: "destructive",
  muted: "secondary",
} as const

const dotTone = {
  default: "bg-primary-foreground/80",
  brand: "bg-coral",
  success: "bg-success",
  warning: "bg-warning-foreground",
  danger: "bg-destructive",
  muted: "bg-muted-foreground",
} as const

type StatusBadgeProps = {
  label: string
  tone?: keyof typeof toneMap
  className?: string
}

export function StatusBadge({
  label,
  tone = "muted",
  className,
}: StatusBadgeProps) {
  return (
    <Badge variant={toneMap[tone]} className={cn("gap-1.5 font-medium", className)}>
      <span className={cn("size-1.5 rounded-full", dotTone[tone])} />
      {label}
    </Badge>
  )
}

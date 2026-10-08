import type { LucideIcon } from "lucide-react"

import { cn } from "@hr/lib/utils"

type WidgetEmptyProps = {
  icon?: LucideIcon
  title: string
  description: string
  className?: string
}

export function WidgetEmpty({
  icon: Icon,
  title,
  description,
  className,
}: WidgetEmptyProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 px-3 py-8 text-center",
        className
      )}
    >
      {Icon ? <Icon className="size-4 text-muted-foreground" /> : null}
      <p className="font-heading text-sm font-medium">{title}</p>
      <p className="max-w-[220px] text-xs leading-5 text-muted-foreground">
        {description}
      </p>
    </div>
  )
}

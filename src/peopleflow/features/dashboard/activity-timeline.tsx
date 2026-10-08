import { Activity } from "lucide-react"

import { DashboardPanel } from "@hr/features/dashboard/dashboard-panel"
import { WidgetEmpty } from "@hr/features/dashboard/widget-empty"
import { cn } from "@hr/lib/utils"
import type { DashboardActivity } from "@hr/types/dashboard"

const toneDot = {
  warning: "bg-warning",
  brand: "bg-coral",
  success: "bg-success",
  default: "bg-navy dark:bg-foreground",
  muted: "bg-muted-foreground",
} as const

export function ActivityTimeline({ items }: { items: DashboardActivity[] }) {
  return (
    <DashboardPanel
      title="Recent activity"
      description="A quiet log of people work."
    >
      {items.length === 0 ? (
        <WidgetEmpty
          icon={Activity}
          title="Nothing new"
          description="Approvals, uploads, and check-ins will land in this timeline."
        />
      ) : (
        <ol className="relative space-y-0">
          {items.map((item, index) => (
            <li key={item.id} className="relative flex gap-3 pb-4 last:pb-0">
              {index !== items.length - 1 ? (
                <span
                  aria-hidden
                  className="absolute top-3 left-[5px] h-[calc(100%-8px)] w-px bg-border"
                />
              ) : null}
              <span
                aria-hidden
                className={cn(
                  "relative z-10 mt-1.5 size-2.5 shrink-0 rounded-full ring-4 ring-card",
                  toneDot[item.tone]
                )}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium">{item.title}</p>
                  <time className="shrink-0 text-[11px] text-muted-foreground" dateTime={item.createdAt}>
                    {item.time}
                  </time>
                </div>
                {item.detail ? (
                  <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                    {item.detail}
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      )}
    </DashboardPanel>
  )
}

import { CalendarDays } from "lucide-react"

import { DashboardPanel } from "@hr/features/dashboard/dashboard-panel"
import { WidgetEmpty } from "@hr/features/dashboard/widget-empty"
import type { DashboardHoliday } from "@hr/types/dashboard"

export function UpcomingHolidays({ holidays }: { holidays: DashboardHoliday[] }) {
  return (
    <DashboardPanel title="Upcoming holidays" description="Plan coverage early.">
      {holidays.length === 0 ? (
        <WidgetEmpty
          icon={CalendarDays}
          title="No holidays on the horizon"
          description="Regional and company days off will show up here."
        />
      ) : (
        <ul className="space-y-3">
          {holidays.map((holiday) => {
            const [day, month] = holiday.date.split(" ")
            return (
              <li key={holiday.id} className="flex gap-3">
                <div className="flex size-11 shrink-0 flex-col items-center justify-center rounded-lg bg-muted text-center">
                  <span className="font-heading text-sm font-semibold leading-none">
                    {day}
                  </span>
                  <span className="mt-0.5 text-[10px] tracking-wide text-muted-foreground uppercase">
                    {month}
                  </span>
                </div>
                <div className="min-w-0 pt-0.5">
                  <p className="truncate text-sm font-medium">{holiday.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {holiday.region} · {holiday.when}
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </DashboardPanel>
  )
}

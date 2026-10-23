"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import { WEEKDAY_LABELS_MON, WEEKDAY_LABELS_SUN } from "@hr/constants/attendance"
import { monthLabel, shiftMonth, weekdayOffset } from "@hr/features/attendance/helpers"
import { cn } from "@hr/lib/utils"
import type { LeaveCalendar, LeaveCalendarDay } from "@hr/types/leave"

function dayTone(day: LeaveCalendarDay) {
  if (day.holiday) return "bg-navy/10 text-foreground"
  if (!day.isWorkingDay) return "text-muted-foreground"
  if (day.items.some((item) => item.status === "approved")) return "bg-coral/15 text-foreground"
  if (day.items.some((item) => item.status === "pending")) return "bg-warning/20 text-warning-foreground"
  return "text-foreground"
}

export function LeaveCalendarGrid({
  calendar,
  onMonthChange,
}: {
  calendar: LeaveCalendar
  onMonthChange: (month: string) => void
}) {
  const labels = calendar.weekStartsOn === "sunday" ? WEEKDAY_LABELS_SUN : WEEKDAY_LABELS_MON
  const pad = calendar.days[0] ? weekdayOffset(calendar.days[0].date, calendar.weekStartsOn) : 0
  const cells: (LeaveCalendarDay | null)[] = [...Array(pad).fill(null), ...calendar.days]

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-3">
        <div>
          <CardTitle>Leave calendar</CardTitle>
          <CardDescription>{monthLabel(calendar.month)}</CardDescription>
        </div>
        <div className="flex gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => onMonthChange(shiftMonth(calendar.month, -1))}
            aria-label="Previous month"
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => onMonthChange(shiftMonth(calendar.month, 1))}
            aria-label="Next month"
          >
            <ChevronRight />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] tracking-wide text-muted-foreground uppercase">
          {labels.map((label) => (
            <div key={label} className="py-1">
              {label}
            </div>
          ))}
        </div>
        <div className="mt-1 grid grid-cols-7 gap-1">
          {cells.map((day, index) =>
            day ? (
              <div
                key={day.date}
                className={cn(
                  "flex min-h-16 flex-col rounded-lg px-1.5 py-1.5 text-left",
                  dayTone(day),
                  day.isToday && "ring-1 ring-coral"
                )}
              >
                <span className="text-xs font-medium">{Number(day.date.slice(8))}</span>
                <span className="mt-auto truncate text-[10px] leading-4 opacity-80">
                  {day.holiday ??
                    (day.items[0]
                      ? day.items.length > 1
                        ? `${day.items[0].type} +${day.items.length - 1}`
                        : day.items[0].isMine
                          ? day.items[0].type
                          : day.items[0].name
                      : "")}
                </span>
              </div>
            ) : (
              <div key={`pad-${index}`} />
            )
          )}
        </div>
      </CardContent>
    </Card>
  )
}

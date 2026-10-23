"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import { WEEKDAY_LABELS_MON, WEEKDAY_LABELS_SUN } from "@hr/constants/attendance"
import { monthLabel, shiftMonth, weekdayOffset } from "@hr/features/attendance/helpers"
import { cn } from "@hr/lib/utils"
import type { AttendanceCalendar, CalendarDay } from "@hr/types/attendance"

function dayTone(day: CalendarDay) {
  if (day.status === "present" || day.status === "wfh") return "bg-success/20 text-success-foreground"
  if (day.status === "late" || day.status === "half_day") return "bg-warning/20 text-warning-foreground"
  if (day.status === "absent") return "bg-destructive/10 text-destructive"
  if (day.status === "leave") return "bg-coral/15 text-foreground"
  if (day.status === "holiday") return "bg-navy/10 text-foreground"
  if (day.status === "rest") return "text-muted-foreground"
  return "text-muted-foreground"
}

export function AttendanceCalendar({
  calendar,
  onMonthChange,
}: {
  calendar: AttendanceCalendar
  onMonthChange: (month: string) => void
}) {
  const labels = calendar.weekStartsOn === "sunday" ? WEEKDAY_LABELS_SUN : WEEKDAY_LABELS_MON
  const pad = calendar.days[0] ? weekdayOffset(calendar.days[0].date, calendar.weekStartsOn) : 0
  const cells: (CalendarDay | null)[] = [...Array(pad).fill(null), ...calendar.days]

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-3">
        <div>
          <CardTitle>Monthly calendar</CardTitle>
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
                  {day.holiday ?? (day.status === "rest" ? "" : day.checkIn ?? "")}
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

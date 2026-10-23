"use client"

import { useEffect, useState } from "react"
import { Coffee, LogIn, LogOut } from "lucide-react"

import { NumberValue } from "@hr/components/shared/typography"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent } from "@hr/components/ui/card"
import { Checkbox } from "@hr/components/ui/checkbox"
import { SESSION_STATUS_LABELS } from "@hr/constants/attendance"
import { clockParts, formatDuration, liveMinutes } from "@hr/features/attendance/helpers"
import { cn } from "@hr/lib/utils"
import type { WorkdayToday } from "@hr/types/attendance"

function useTickingNow() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  return now
}

export function WorkdayCard({
  today,
  pending,
  onCheckIn,
  onCheckOut,
  onStartBreak,
  onEndBreak,
}: {
  today: WorkdayToday
  pending?: boolean
  onCheckIn: (wfh: boolean) => void
  onCheckOut: () => void
  onStartBreak: () => void
  onEndBreak: () => void
}) {
  const now = useTickingNow()
  const clock = clockParts(now, today.timezone)
  const live = liveMinutes(today.attendance, now, today.expectedMinutes)
  const progress =
    today.expectedMinutes === 0
      ? 0
      : Math.min(100, Math.round((live.workingMinutes / today.expectedMinutes) * 100))
  const [wfh, setWfh] = useState(today.employee?.workLocation === "remote")
  const session = today.sessionStatus
  const canPunch = session === "not_started" || session === "holiday"
  const working = session === "working"
  const onBreak = session === "on_break"

  return (
    <Card className="overflow-hidden border-0 bg-navy text-white shadow-[var(--shadow-card)]">
      <CardContent className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] text-white/55 uppercase">
            {clock.weekday} · {clock.day} {clock.month}
          </p>
          <div className="mt-3 flex items-end gap-1 font-number tracking-tight">
            <NumberValue className="text-6xl text-white sm:text-7xl">
              {clock.hour}
              <span className="text-coral">:</span>
              {clock.minute}
            </NumberValue>
            <span className="mb-2 text-lg text-white/50">{clock.second}</span>
          </div>
          <p className="mt-3 text-sm text-white/70">{today.timezone.replace(/_/g, " ")}</p>
          <p
            className={cn(
              "mt-5 inline-flex rounded-full px-3 py-1 text-xs font-medium",
              session === "working" && "bg-success/20 text-success",
              session === "on_break" && "bg-warning/20 text-warning",
              session === "checked_out" && "bg-white/10 text-white",
              (session === "not_started" || session === "holiday") && "bg-white/10 text-white/80",
              session === "on_leave" && "bg-coral/20 text-coral"
            )}
          >
            {SESSION_STATUS_LABELS[session]}
          </p>
        </div>

        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-3">
            <Metric label="Worked" value={formatDuration(live.workingMinutes)} />
            <Metric label="Break" value={formatDuration(live.breakMinutes)} />
            <Metric
              label="Checkout"
              value={
                today.attendance?.checkOutLabel ?? today.expectedCheckoutLabel
              }
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between text-xs text-white/60">
              <span>Toward {formatDuration(today.expectedMinutes)}</span>
              <span>{progress}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-coral transition-[width] duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {session === "on_leave" ? (
            <p className="text-sm text-white/70">Approved leave is covering today. Enjoy the time away.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {canPunch ? (
                <label className="flex items-center gap-2 text-sm text-white/80">
                  <Checkbox
                    checked={wfh}
                    onCheckedChange={(checked) => setWfh(Boolean(checked))}
                    className="border-white/30 data-checked:border-coral data-checked:bg-coral"
                  />
                  Working from home
                </label>
              ) : null}
              <div className="flex flex-wrap gap-2">
                {canPunch ? (
                  <Button variant="brand" disabled={pending} onClick={() => onCheckIn(wfh)}>
                    <LogIn />
                    Check in
                  </Button>
                ) : null}
                {working ? (
                  <>
                    <Button variant="secondary" disabled={pending} onClick={onStartBreak}>
                      <Coffee />
                      Start break
                    </Button>
                    <Button variant="outline" disabled={pending} onClick={onCheckOut} className="border-white/20 bg-transparent text-white hover:bg-white/10">
                      <LogOut />
                      Check out
                    </Button>
                  </>
                ) : null}
                {onBreak ? (
                  <Button variant="brand" disabled={pending} onClick={onEndBreak}>
                    <Coffee />
                    End break
                  </Button>
                ) : null}
                {session === "checked_out" ? (
                  <p className="text-sm text-white/70">
                    {today.attendance?.checkInLabel} – {today.attendance?.checkOutLabel}
                    {live.overtimeMinutes > 0 ? ` · ${formatDuration(live.overtimeMinutes)} overtime` : ""}
                  </p>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/10 px-3 py-3">
      <p className="text-[10px] tracking-[0.14em] text-white/50 uppercase">{label}</p>
      <p className="font-number mt-1 text-lg font-semibold">{value}</p>
    </div>
  )
}

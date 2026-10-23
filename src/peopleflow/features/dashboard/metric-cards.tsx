"use client"

import Link from "next/link"

import { NumberValue } from "@hr/components/shared/typography"
import { Avatar, AvatarFallback, AvatarImage } from "@hr/components/ui/avatar"
import { Card, CardContent } from "@hr/components/ui/card"
import { Can } from "@hr/components/auth/can"
import { PERMISSIONS } from "@hr/constants/permissions"
import { paths } from "@hr/constants/paths"
import { WidgetEmpty } from "@hr/features/dashboard/widget-empty"
import { cn } from "@hr/lib/utils"
import type { DashboardSummary } from "@hr/types/dashboard"
import { UserRoundX } from "lucide-react"

function PresenceRing({ percent }: { percent: number }) {
  const radius = 34
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - percent / 100)

  return (
    <svg viewBox="0 0 80 80" className="size-[4.5rem]" aria-hidden>
      <circle
        cx="40"
        cy="40"
        r={radius}
        fill="none"
        className="stroke-muted"
        strokeWidth="6"
      />
      <circle
        cx="40"
        cy="40"
        r={radius}
        fill="none"
        className="stroke-success"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform="rotate(-90 40 40)"
      />
    </svg>
  )
}

export function PresentTodayCard({
  className,
  presentToday,
  expectedToday,
  presentPercent,
}: {
  className?: string
  presentToday: number
  expectedToday: number
  presentPercent: number
}) {
  return (
    <Card className={cn("h-full", className)}>
      <CardContent className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
            Present today
          </p>
          <NumberValue className="mt-2 text-3xl">{presentPercent}%</NumberValue>
          <p className="mt-1 text-sm text-muted-foreground">
            {presentToday} of {expectedToday} checked in
          </p>
        </div>
        <PresenceRing percent={presentPercent} />
      </CardContent>
    </Card>
  )
}

export function OnLeaveCard({
  count,
  people,
}: {
  count: number
  people: DashboardSummary["onLeave"]
}) {
  const preview = people.slice(0, 3)
  const extra = Math.max(0, count - preview.length)

  return (
    <Card className="h-full">
      <CardContent className="space-y-4">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
              On leave
            </p>
            <p className="mt-1 text-sm text-muted-foreground">Away from the floor</p>
          </div>
          <NumberValue className="text-3xl">{count}</NumberValue>
        </div>
        {preview.length === 0 ? (
          <WidgetEmpty
            icon={UserRoundX}
            title="Nobody is away"
            description="Approved leave for today will appear here."
            className="py-4"
          />
        ) : (
          <>
            <ul className="space-y-2.5">
              {preview.map((person) => (
                <li key={person.id} className="flex items-center gap-2.5">
                  <Avatar size="sm">
                    {person.profileImage ? (
                      <AvatarImage src={person.profileImage} alt="" />
                    ) : null}
                    <AvatarFallback className="bg-warning/25 text-[10px] text-warning-foreground">
                      {person.initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{person.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {person.department} · {person.type}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            {extra > 0 ? (
              <p className="text-xs text-muted-foreground">
                +{extra} more on approved time away
              </p>
            ) : null}
          </>
        )}
      </CardContent>
    </Card>
  )
}

export function PendingRequestsCard({
  count,
  requests,
}: {
  count: number
  requests: DashboardSummary["pendingRequests"]
}) {
  return (
    <Card className="h-full">
      <CardContent className="flex gap-4">
        <div
          className={cn(
            "flex w-14 shrink-0 flex-col items-center justify-center rounded-lg bg-coral/10 py-3"
          )}
        >
          <NumberValue className="text-3xl text-foreground">{count}</NumberValue>
          <span className="mt-1 text-[10px] tracking-wide text-muted-foreground uppercase">
            Open
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
              Pending requests
            </p>
            <Link
              href={paths.leave}
              className="text-xs font-medium text-foreground underline-offset-4 hover:underline"
            >
              Review
            </Link>
          </div>
          {requests.length === 0 ? (
            <p className="text-sm text-muted-foreground">No requests waiting.</p>
          ) : (
            <ul className="space-y-2">
              {requests.slice(0, 3).map((request) => (
                <li key={request.id} className="min-w-0">
                  <p className="truncate text-sm font-medium">{request.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{request.detail}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export function MetricColumn({ dashboard }: { dashboard: DashboardSummary }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-1">
      <Can
        anyOf={[
          PERMISSIONS.ATTENDANCE_READ,
          PERMISSIONS.ATTENDANCE_READ_TEAM,
          PERMISSIONS.ATTENDANCE_READ_SELF,
        ]}
      >
        <PresentTodayCard
          className="sm:col-span-2 xl:col-span-1"
          presentToday={dashboard.totals.presentToday}
          expectedToday={dashboard.totals.expectedToday}
          presentPercent={dashboard.totals.presentPercent}
        />
      </Can>
      <Can
        anyOf={[
          PERMISSIONS.LEAVE_READ,
          PERMISSIONS.LEAVE_READ_TEAM,
          PERMISSIONS.LEAVE_APPROVE_TEAM,
        ]}
      >
        <OnLeaveCard count={dashboard.totals.onLeaveToday} people={dashboard.onLeave} />
      </Can>
      <Can anyOf={[PERMISSIONS.LEAVE_APPROVE_TEAM, PERMISSIONS.LEAVE_MANAGE]}>
        <PendingRequestsCard
          count={dashboard.totals.pendingLeaveRequests}
          requests={dashboard.pendingRequests}
        />
      </Can>
    </div>
  )
}

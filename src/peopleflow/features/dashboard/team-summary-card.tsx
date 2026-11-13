"use client"

import Link from "next/link"
import { ArrowDownRight, ArrowUpRight } from "lucide-react"
import { Area, AreaChart } from "recharts"

import { NumberValue } from "@hr/components/shared/typography"
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from "@hr/components/ui/avatar"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent } from "@hr/components/ui/card"
import { Can } from "@hr/components/auth/can"
import { PERMISSIONS } from "@hr/constants/permissions"
import { paths } from "@hr/constants/paths"
import {
  ChartFrame,
  ChartTooltip,
  Tooltip,
} from "@hr/features/dashboard/chart-frame"
import { cn } from "@hr/lib/utils"
import type { DashboardPerson, DashboardSummary } from "@hr/types/dashboard"
import { getDummyAvatarUrl } from "@hr/lib/dummy-avatar"

export function TeamSummaryCard({
  totals,
  employeeGrowth,
  recentHires,
}: {
  totals: DashboardSummary["totals"]
  employeeGrowth: DashboardSummary["employeeGrowth"]
  recentHires: DashboardPerson[]
}) {
  const overflow = Math.max(0, totals.employees - recentHires.length)
  const growthUp = totals.growthPercent >= 0

  return (
    <Card className="h-full">
      <CardContent className="flex h-full flex-col justify-between gap-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
              Team today
            </p>
            <div className="mt-3 flex items-end gap-3">
              <NumberValue className="text-5xl tracking-tight sm:text-6xl">
                {totals.employees}
              </NumberValue>
              <span className="mb-1.5 text-sm text-muted-foreground">people</span>
            </div>
            <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
              The whole company, in one calm number. New joiners this month are
              already in the directory.
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 sm:items-end">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium",
                totals.growthPercent === 0
                  ? "bg-muted text-muted-foreground"
                  : growthUp
                    ? "bg-success/12 text-success-foreground dark:text-success"
                    : "bg-destructive/12 text-destructive"
              )}
            >
              {growthUp ? (
                <ArrowUpRight className="size-3.5" />
              ) : (
                <ArrowDownRight className="size-3.5" />
              )}
              {Math.abs(totals.growthPercent)}% {totals.growthLabel}
            </span>
            {recentHires.length > 0 ? (
              <AvatarGroup>
                {recentHires.map((person) => (
                  <Avatar key={person.id} size="lg">
                    <AvatarImage src={person.profileImage || getDummyAvatarUrl(person.id || person.name)} alt="" />
                    <AvatarFallback className="bg-navy text-[11px] text-white">
                      {person.initials}
                    </AvatarFallback>
                  </Avatar>
                ))}
                {overflow > 0 ? (
                  <AvatarGroupCount className="size-10 text-xs">+{overflow}</AvatarGroupCount>
                ) : null}
              </AvatarGroup>
            ) : null}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <p className="mb-2 text-xs text-muted-foreground">Headcount, six months</p>
            <ChartFrame height={72}>
              <AreaChart data={employeeGrowth} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                <Tooltip content={<ChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="count"
                  name="People"
                  stroke="var(--coral)"
                  strokeWidth={2}
                  fill="var(--coral)"
                  fillOpacity={0.12}
                  dot={false}
                  activeDot={{ r: 3, strokeWidth: 0, fill: "var(--coral)" }}
                />
              </AreaChart>
            </ChartFrame>
          </div>
          <Can anyOf={[PERMISSIONS.EMPLOYEES_READ, PERMISSIONS.EMPLOYEES_READ_TEAM]}>
            <Button
              nativeButton={false}
              render={<Link href={paths.employees} />}
              variant="outline"
              size="sm"
            >
              Open directory
            </Button>
          </Can>
        </div>
      </CardContent>
    </Card>
  )
}

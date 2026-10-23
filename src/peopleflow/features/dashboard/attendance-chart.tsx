"use client"

import Link from "next/link"
import { ClipboardCheck } from "lucide-react"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"

import { Button } from "@hr/components/ui/button"
import { paths } from "@hr/constants/paths"
import {
  ChartFrame,
  ChartTooltip,
  Tooltip,
  chartAxisTick,
} from "@hr/features/dashboard/chart-frame"
import { DashboardPanel } from "@hr/features/dashboard/dashboard-panel"
import { WidgetEmpty } from "@hr/features/dashboard/widget-empty"
import type { DashboardSummary } from "@hr/types/dashboard"

export function AttendanceChart({ data }: { data: DashboardSummary["attendanceTrend"] }) {
  const max = Math.max(0, ...data.map((point) => point.present + point.leave))
  const domainMax = max <= 4 ? 4 : Math.ceil(max / 5) * 5
  const empty = data.length === 0 || max === 0

  return (
    <DashboardPanel
      title="Attendance overview"
      description="Checked-in versus approved leave over the last ten working days."
      action={
        <Button
          nativeButton={false}
          render={<Link href={paths.attendance} />}
          variant="ghost"
          size="sm"
        >
          Details
        </Button>
      }
    >
      {empty ? (
        <WidgetEmpty
          icon={ClipboardCheck}
          title="No attendance yet"
          description="Daily check-ins and approved leave will chart here."
        />
      ) : (
        <ChartFrame height={248}>
          <AreaChart
            data={data}
            margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
          >
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 6" />
            <XAxis
              dataKey="label"
              tick={chartAxisTick()}
              tickLine={false}
              axisLine={false}
              interval={1}
            />
            <YAxis
              tick={chartAxisTick()}
              tickLine={false}
              axisLine={false}
              width={36}
              domain={[0, domainMax]}
            />
            <Tooltip content={<ChartTooltip />} />
            <Area
              type="monotone"
              dataKey="present"
              name="Present"
              stackId="attendance"
              stroke="var(--chart-1)"
              strokeWidth={2}
              fill="var(--chart-1)"
              fillOpacity={0.16}
              dot={false}
              activeDot={{ r: 3.5, strokeWidth: 0, fill: "var(--chart-1)" }}
            />
            <Area
              type="monotone"
              dataKey="leave"
              name="On leave"
              stackId="attendance"
              stroke="var(--warning)"
              strokeWidth={2}
              fill="var(--warning)"
              fillOpacity={0.22}
              dot={false}
              activeDot={{ r: 3.5, strokeWidth: 0, fill: "var(--warning)" }}
            />
          </AreaChart>
        </ChartFrame>
      )}
    </DashboardPanel>
  )
}

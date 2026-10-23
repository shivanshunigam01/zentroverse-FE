"use client"

import Link from "next/link"
import { Building2 } from "lucide-react"
import { Bar, BarChart, Cell, XAxis, YAxis } from "recharts"

import { Button } from "@hr/components/ui/button"
import { DASHBOARD_CHART_COLORS } from "@hr/constants/dashboard"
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

export function DepartmentChart({
  departments,
  totalEmployees,
}: {
  departments: DashboardSummary["departmentDistribution"]
  totalEmployees: number
}) {
  const chartData = departments.map((department, index) => ({
    ...department,
    fill: DASHBOARD_CHART_COLORS[index % DASHBOARD_CHART_COLORS.length],
    fillOpacity: index % 2 === 0 ? 1 : 0.55,
  }))

  return (
    <DashboardPanel
      title="Department mix"
      description={
        departments.length === 0
          ? "People grouped by team."
          : `${totalEmployees} people across ${departments.length} teams.`
      }
      action={
        <Button
          nativeButton={false}
          render={<Link href={paths.departments} />}
          variant="ghost"
          size="sm"
        >
          Teams
        </Button>
      }
      contentClassName="pt-1"
    >
      {chartData.length === 0 ? (
        <WidgetEmpty
          icon={Building2}
          title="No departments yet"
          description="Add teams and assign people to see the mix."
        />
      ) : (
        <ChartFrame height={268}>
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 0, right: 12, left: 4, bottom: 0 }}
            barCategoryGap={14}
          >
            <XAxis type="number" hide />
            <YAxis
              type="category"
              dataKey="name"
              width={92}
              tick={chartAxisTick()}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.4 }} />
            <Bar dataKey="count" name="People" radius={[0, 4, 4, 0]} barSize={10} maxBarSize={12}>
              {chartData.map((entry) => (
                <Cell
                  key={entry.id}
                  fill={entry.fill}
                  fillOpacity={entry.fillOpacity}
                />
              ))}
            </Bar>
          </BarChart>
        </ChartFrame>
      )}
    </DashboardPanel>
  )
}

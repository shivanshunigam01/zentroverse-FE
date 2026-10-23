"use client"

import { Bar, BarChart, Cell, XAxis, YAxis } from "recharts"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import { DASHBOARD_CHART_COLORS } from "@hr/constants/dashboard"
import {
  PERFORMANCE_RATING_LABELS,
  formatRating,
  type PerformanceRating,
} from "@hr/constants/performance"
import {
  ChartFrame,
  ChartTooltip,
  Tooltip,
  chartAxisTick,
} from "@hr/features/dashboard/chart-frame"
import type { RatingDistribution, RatingHistoryPoint } from "@hr/types/performance"

export function RatingChart({
  average,
  count,
  distribution,
  history,
}: {
  average: number | null
  count: number
  distribution: RatingDistribution[]
  history: RatingHistoryPoint[]
}) {
  const chartData = distribution.map((item) => ({
    name: String(item.rating),
    count: item.count,
    label: PERFORMANCE_RATING_LABELS[item.rating as PerformanceRating] ?? String(item.rating),
  }))
  const hasRatings = count > 0
  const historyData = history.map((item) => ({
    period: item.period,
    Manager: item.manager,
    Self: item.self,
  }))

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Rating distribution</CardTitle>
          <CardDescription>
            {hasRatings
              ? `Average ${formatRating(average)} from ${count} submitted ${count === 1 ? "review" : "reviews"}.`
              : "Submitted ratings will appear here."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {hasRatings ? (
            <ChartFrame height={220}>
              <BarChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <XAxis dataKey="name" tick={chartAxisTick()} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} width={28} tick={chartAxisTick()} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.4 }} />
                <Bar dataKey="count" name="Reviews" radius={[4, 4, 0, 0]} barSize={28}>
                  {chartData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={DASHBOARD_CHART_COLORS[index % DASHBOARD_CHART_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ChartFrame>
          ) : (
            <p className="py-8 text-sm text-muted-foreground">No submitted ratings yet.</p>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Ratings by period</CardTitle>
          <CardDescription>Manager and self scores across review cycles.</CardDescription>
        </CardHeader>
        <CardContent>
          {historyData.length > 0 ? (
            <ChartFrame height={220}>
              <BarChart data={historyData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <XAxis dataKey="period" tick={chartAxisTick()} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} width={28} tick={chartAxisTick()} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.4 }} />
                <Bar dataKey="Manager" fill={DASHBOARD_CHART_COLORS[0]} radius={[4, 4, 0, 0]} barSize={14} />
                <Bar dataKey="Self" fill={DASHBOARD_CHART_COLORS[1]} radius={[4, 4, 0, 0]} barSize={14} />
              </BarChart>
            </ChartFrame>
          ) : (
            <p className="py-8 text-sm text-muted-foreground">Period history will show after reviews are submitted.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

"use client"

import type { ReactNode } from "react"
import { BarChart3 } from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts"

import { DASHBOARD_CHART_COLORS } from "@hr/constants/dashboard"
import {
  ChartFrame,
  ChartTooltip,
  Tooltip,
  chartAxisTick,
} from "@hr/features/dashboard/chart-frame"
import { WidgetEmpty } from "@hr/features/dashboard/widget-empty"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import type { ReportChart, ReportPie } from "@hr/types/reports"

function hasPoints(chart?: ReportChart) {
  return Boolean(chart && chart.points.some((point) => chart.keys.some((key) => Number(point[key.key]) > 0)))
}

export function ReportLineChart({ chart }: { chart: ReportChart }) {
  if (!hasPoints(chart)) {
    return (
      <ChartCard title={chart.title} description={chart.description}>
        <WidgetEmpty icon={BarChart3} title="No trend yet" description="Values in this range will chart here." />
      </ChartCard>
    )
  }

  return (
    <ChartCard title={chart.title} description={chart.description}>
      <ChartFrame height={240}>
        <LineChart data={chart.points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 6" />
          <XAxis dataKey="label" tick={chartAxisTick()} tickLine={false} axisLine={false} interval="preserveStartEnd" />
          <YAxis tick={chartAxisTick()} tickLine={false} axisLine={false} width={40} allowDecimals={false} />
          <Tooltip content={<ChartTooltip />} />
          {chart.keys.map((key, index) => (
            <Line
              key={key.key}
              type="monotone"
              dataKey={key.key}
              name={key.name}
              stroke={DASHBOARD_CHART_COLORS[index % DASHBOARD_CHART_COLORS.length]}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 3.5, strokeWidth: 0 }}
            />
          ))}
        </LineChart>
      </ChartFrame>
    </ChartCard>
  )
}

export function ReportBarChart({ chart }: { chart: ReportChart }) {
  if (!hasPoints(chart)) {
    return (
      <ChartCard title={chart.title} description={chart.description}>
        <WidgetEmpty icon={BarChart3} title="No data yet" description="This breakdown will appear when records exist." />
      </ChartCard>
    )
  }

  const horizontal = chart.layout === "horizontal"
  const categoryWidth = Math.min(
    140,
    Math.max(72, ...chart.points.map((point) => String(point.label).length * 7))
  )

  return (
    <ChartCard title={chart.title} description={chart.description}>
      <ChartFrame height={horizontal ? Math.max(220, chart.points.length * 28) : 240}>
        {horizontal ? (
          <BarChart
            data={chart.points}
            layout="vertical"
            margin={{ top: 0, right: 12, left: 4, bottom: 0 }}
            barCategoryGap={10}
          >
            <XAxis type="number" hide />
            <YAxis
              type="category"
              dataKey="label"
              width={categoryWidth}
              tick={chartAxisTick()}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.4 }} />
            {chart.keys.map((key, index) => (
              <Bar
                key={key.key}
                dataKey={key.key}
                name={key.name}
                fill={DASHBOARD_CHART_COLORS[index % DASHBOARD_CHART_COLORS.length]}
                radius={[0, 4, 4, 0]}
                barSize={10}
                maxBarSize={12}
              />
            ))}
          </BarChart>
        ) : (
          <BarChart data={chart.points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 6" />
            <XAxis dataKey="label" tick={chartAxisTick()} tickLine={false} axisLine={false} />
            <YAxis tick={chartAxisTick()} tickLine={false} axisLine={false} width={36} allowDecimals={false} />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.4 }} />
            {chart.keys.map((key, index) => (
              <Bar
                key={key.key}
                dataKey={key.key}
                name={key.name}
                fill={DASHBOARD_CHART_COLORS[index % DASHBOARD_CHART_COLORS.length]}
                radius={[4, 4, 0, 0]}
                barSize={chart.keys.length > 1 ? 14 : 28}
              />
            ))}
          </BarChart>
        )}
      </ChartFrame>
    </ChartCard>
  )
}

export function ReportDonutChart({ chart }: { chart: ReportPie }) {
  const total = chart.items.reduce((sum, item) => sum + item.value, 0)
  if (total <= 0) {
    return (
      <ChartCard title={chart.title} description={chart.description}>
        <WidgetEmpty icon={BarChart3} title="No mix yet" description="A breakdown will show once there are records." />
      </ChartCard>
    )
  }

  return (
    <ChartCard title={chart.title} description={chart.description}>
      <ChartFrame height={220}>
        <PieChart>
          <Pie
            data={chart.items}
            dataKey="value"
            nameKey="name"
            innerRadius={56}
            outerRadius={80}
            paddingAngle={2}
            stroke="var(--card)"
          >
            {chart.items.map((item, index) => (
              <Cell
                key={item.name}
                fill={DASHBOARD_CHART_COLORS[index % DASHBOARD_CHART_COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip content={<ChartTooltip />} />
        </PieChart>
      </ChartFrame>
      <ul className="mt-3 space-y-1.5">
        {chart.items.map((item, index) => (
          <li key={item.name} className="flex items-center gap-2 text-xs text-muted-foreground">
            <span
              className="size-1.5 rounded-full"
              style={{ background: DASHBOARD_CHART_COLORS[index % DASHBOARD_CHART_COLORS.length] }}
            />
            <span className="capitalize">{item.name}</span>
            <span className="font-number ml-auto text-foreground">{item.value}</span>
          </li>
        ))}
      </ul>
    </ChartCard>
  )
}

function ChartCard({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

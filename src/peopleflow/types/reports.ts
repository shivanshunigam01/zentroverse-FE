export type ReportType =
  | "employee-growth"
  | "attendance"
  | "leave"
  | "department"
  | "recruitment"
  | "payroll"

export type ReportMetric = {
  label: string
  value: string
  hint?: string
}

export type ReportSeriesKey = {
  key: string
  name: string
}

export type ReportChartPoint = Record<string, string | number>

export type ReportNamedValue = {
  name: string
  value: number
}

export type ReportTableColumn = {
  key: string
  label: string
  align?: "left" | "right"
}

export type ReportTableRow = Record<string, string | number | null>

export type ReportChart = {
  title: string
  description?: string
  keys: ReportSeriesKey[]
  points: ReportChartPoint[]
  layout?: "horizontal" | "vertical"
}

export type ReportPie = {
  title: string
  description?: string
  items: ReportNamedValue[]
}

export type ReportPayload = {
  range: { from: string; to: string; fromLabel: string; toLabel: string }
  metrics: ReportMetric[]
  line?: ReportChart
  bar?: ReportChart
  pie?: ReportPie
  table: {
    title: string
    columns: ReportTableColumn[]
    rows: ReportTableRow[]
  }
}

export type ReportQuery = {
  from?: string
  to?: string
  departmentId?: string
}

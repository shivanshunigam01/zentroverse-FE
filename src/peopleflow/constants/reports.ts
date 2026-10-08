import type { ReportType } from "@hr/types/reports"

export const REPORT_TYPES = [
  "employee-growth",
  "attendance",
  "leave",
  "department",
  "recruitment",
  "payroll",
] as const satisfies readonly ReportType[]

export const REPORT_LABELS: Record<ReportType, string> = {
  "employee-growth": "Growth",
  attendance: "Attendance",
  leave: "Leave",
  department: "Departments",
  recruitment: "Recruitment",
  payroll: "Payroll",
}

export const REPORT_TITLES: Record<ReportType, { title: string; description: string }> = {
  "employee-growth": {
    title: "Employee growth",
    description: "Hires, exits, and headcount over time.",
  },
  attendance: {
    title: "Attendance",
    description: "Presence, leave, and absence in the selected range.",
  },
  leave: {
    title: "Leave",
    description: "Approved days, pending requests, and mix by type.",
  },
  department: {
    title: "Departments",
    description: "Current headcount, tenure, and employment mix.",
  },
  recruitment: {
    title: "Recruitment",
    description: "Pipeline, applications, and hires by job.",
  },
  payroll: {
    title: "Payroll",
    description: "Gross, net, and department spend for generated runs.",
  },
}

export function todayKey(timeZone = "Asia/Kolkata") {
  return new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date())
}

export function defaultReportRange() {
  const to = todayKey()
  const fromDate = new Date(`${to}T00:00:00.000Z`)
  fromDate.setUTCMonth(fromDate.getUTCMonth() - 6)
  return { from: fromDate.toISOString().slice(0, 10), to }
}

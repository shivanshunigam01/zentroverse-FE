import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type {
  AttendanceCalendar,
  AttendanceList,
  AttendanceListQuery,
  AttendanceRecord,
  DailyOverview,
  MonthlyReport,
  WorkdayToday,
} from "@hr/types/attendance"

export const attendanceKeys = {
  all: ["attendance"] as const,
  today: ["attendance", "today"] as const,
  calendar: (month: string, employeeId?: string) =>
    ["attendance", "calendar", month, employeeId ?? "me"] as const,
  list: (query: AttendanceListQuery) => ["attendance", "list", query] as const,
  daily: (query: Record<string, string | number | undefined>) =>
    ["attendance", "daily", query] as const,
  monthly: (query: Record<string, string | number | undefined>) =>
    ["attendance", "monthly", query] as const,
}

export async function getTodayAttendance() {
  return apiClient<WorkdayToday>("/attendance/today")
}

export async function checkIn(body: { wfh?: boolean; notes?: string } = {}) {
  return apiClient<WorkdayToday>("/attendance/check-in", { method: "POST", body })
}

export async function checkOut() {
  return apiClient<WorkdayToday>("/attendance/check-out", { method: "POST" })
}

export async function startBreak() {
  return apiClient<WorkdayToday>("/attendance/break/start", { method: "POST" })
}

export async function endBreak() {
  return apiClient<WorkdayToday>("/attendance/break/end", { method: "POST" })
}

export async function getAttendanceCalendar(query: { month?: string; employeeId?: string } = {}) {
  return apiClient<AttendanceCalendar>(`/attendance/calendar${toQueryString(query)}`)
}

export async function listAttendance(query: AttendanceListQuery = {}) {
  return apiClient<AttendanceList>(`/attendance${toQueryString(query)}`)
}

export async function getDailyOverview(
  query: {
    date?: string
    search?: string
    departmentId?: string
    status?: string
    page?: number
    limit?: number
  } = {}
) {
  return apiClient<DailyOverview>(`/attendance/daily${toQueryString(query)}`)
}

export async function getMonthlyReport(
  query: {
    month?: string
    search?: string
    departmentId?: string
    page?: number
    limit?: number
  } = {}
) {
  return apiClient<MonthlyReport>(`/attendance/reports/monthly${toQueryString(query)}`)
}

export async function getAttendance(id: string) {
  const data = await apiClient<{ attendance: AttendanceRecord }>(`/attendance/${id}`)
  return data.attendance
}

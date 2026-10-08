import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type {
  ApplyLeaveInput,
  CreateLeaveTypeInput,
  LeaveBalances,
  LeaveCalendar,
  LeaveList,
  LeaveListQuery,
  LeavePreview,
  LeaveRequest,
  LeaveType,
} from "@hr/types/leave"

export const leaveKeys = {
  all: ["leave"] as const,
  types: ["leave", "types"] as const,
  balances: (employeeId?: string, year?: number) =>
    ["leave", "balances", employeeId ?? "me", year ?? "current"] as const,
  preview: (startDate: string, endDate: string) =>
    ["leave", "preview", startDate, endDate] as const,
  calendar: (month: string, employeeId?: string) =>
    ["leave", "calendar", month, employeeId ?? "scope"] as const,
  requests: (query: LeaveListQuery) => ["leave", "requests", query] as const,
  request: (id: string) => ["leave", "request", id] as const,
}

export async function listLeaveTypes() {
  return apiClient<LeaveType[]>("/leave/types")
}

export async function createLeaveType(body: CreateLeaveTypeInput) {
  return apiClient<LeaveType>("/leave/types", { method: "POST", body })
}

export async function updateLeaveType(id: string, body: Partial<CreateLeaveTypeInput>) {
  return apiClient<LeaveType>(`/leave/types/${id}`, { method: "PATCH", body })
}

export async function getLeaveBalances(query: { employeeId?: string; year?: number } = {}) {
  return apiClient<LeaveBalances>(`/leave/balances${toQueryString(query)}`)
}

export async function previewLeave(query: { startDate: string; endDate: string }) {
  return apiClient<LeavePreview>(`/leave/preview${toQueryString(query)}`)
}

export async function getLeaveCalendar(query: { month?: string; employeeId?: string } = {}) {
  return apiClient<LeaveCalendar>(`/leave/calendar${toQueryString(query)}`)
}

export async function listLeaveRequests(query: LeaveListQuery = {}) {
  return apiClient<LeaveList>(`/leave/requests${toQueryString(query)}`)
}

export async function applyLeave(body: ApplyLeaveInput) {
  return apiClient<LeaveRequest>("/leave/requests", { method: "POST", body })
}

export async function getLeaveRequest(id: string) {
  return apiClient<LeaveRequest>(`/leave/requests/${id}`)
}

export async function cancelLeave(id: string) {
  return apiClient<LeaveRequest>(`/leave/requests/${id}/cancel`, { method: "POST" })
}

export async function approveLeave(id: string, comment?: string) {
  return apiClient<LeaveRequest>(`/leave/requests/${id}/approve`, {
    method: "POST",
    body: { comment },
  })
}

export async function rejectLeave(id: string, comment?: string) {
  return apiClient<LeaveRequest>(`/leave/requests/${id}/reject`, {
    method: "POST",
    body: { comment },
  })
}

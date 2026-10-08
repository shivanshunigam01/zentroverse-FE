import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type { Employee, EmployeeListQuery } from "@hr/types/employees"
import type { Paginated } from "@hr/types/organization"

export const employeeKeys = {
  list: (query: EmployeeListQuery) => ["employees", query] as const,
  detail: (id: string) => ["employee", id] as const,
  me: ["employee", "me"] as const,
}

export async function listEmployees(query: EmployeeListQuery = {}) {
  return apiClient<Paginated<Employee>>(`/employees${toQueryString(query)}`)
}

export async function getEmployee(id: string) {
  const data = await apiClient<{ employee: Employee }>(`/employees/${id}`)
  return data.employee
}

export async function getMyEmployee() {
  const data = await apiClient<{ employee: Employee }>("/employees/me")
  return data.employee
}

export async function createEmployee(body: Record<string, unknown>) {
  const data = await apiClient<{ employee: Employee }>("/employees", {
    method: "POST",
    body,
  })
  return data.employee
}

export async function updateEmployee(id: string, body: Record<string, unknown>) {
  const data = await apiClient<{ employee: Employee }>(`/employees/${id}`, {
    method: "PATCH",
    body,
  })
  return data.employee
}

export async function activateEmployee(id: string) {
  const data = await apiClient<{ employee: Employee }>(`/employees/${id}/activate`, {
    method: "PATCH",
  })
  return data.employee
}

export async function deactivateEmployee(id: string) {
  const data = await apiClient<{ employee: Employee }>(`/employees/${id}/deactivate`, {
    method: "PATCH",
  })
  return data.employee
}

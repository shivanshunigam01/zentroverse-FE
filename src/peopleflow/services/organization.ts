import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type {
  Department,
  Designation,
  ListQuery,
  Organization,
  OrganizationMember,
  Paginated,
} from "@hr/types/organization"

export const organizationKeys = {
  organization: ["organization"] as const,
  members: ["organization", "members"] as const,
  departments: (query: ListQuery) => ["departments", query] as const,
  department: (id: string) => ["department", id] as const,
  designations: (query: ListQuery) => ["designations", query] as const,
  designation: (id: string) => ["designation", id] as const,
}

export async function getOrganization() {
  const data = await apiClient<{ organization: Organization }>("/organization")
  return data.organization
}

export async function updateOrganization(body: Partial<Organization>) {
  const data = await apiClient<{ organization: Organization }>("/organization", {
    method: "PATCH",
    body,
  })
  return data.organization
}

export async function listMembers() {
  const data = await apiClient<{ items: OrganizationMember[] }>("/organization/members")
  return data.items
}

export async function listDepartments(query: ListQuery = {}) {
  return apiClient<Paginated<Department>>(`/departments${toQueryString(query)}`)
}

export async function getDepartment(id: string) {
  const data = await apiClient<{ department: Department }>(`/departments/${id}`)
  return data.department
}

export async function createDepartment(body: {
  name: string
  code: string
  description?: string
  headId?: string | null
  isActive?: boolean
}) {
  const data = await apiClient<{ department: Department }>("/departments", {
    method: "POST",
    body,
  })
  return data.department
}

export async function updateDepartment(
  id: string,
  body: Partial<{
    name: string
    code: string
    description?: string
    headId?: string | null
    isActive?: boolean
  }>
) {
  const data = await apiClient<{ department: Department }>(`/departments/${id}`, {
    method: "PATCH",
    body,
  })
  return data.department
}

export async function deleteDepartment(id: string) {
  await apiClient<undefined>(`/departments/${id}`, { method: "DELETE" })
}

export async function listDesignations(query: ListQuery = {}) {
  return apiClient<Paginated<Designation>>(`/designations${toQueryString(query)}`)
}

export async function getDesignation(id: string) {
  const data = await apiClient<{ designation: Designation }>(`/designations/${id}`)
  return data.designation
}

export async function createDesignation(body: {
  title: string
  departmentId: string
  description?: string
  isActive?: boolean
}) {
  const data = await apiClient<{ designation: Designation }>("/designations", {
    method: "POST",
    body,
  })
  return data.designation
}

export async function updateDesignation(
  id: string,
  body: Partial<{
    title: string
    departmentId: string
    description?: string
    isActive?: boolean
  }>
) {
  const data = await apiClient<{ designation: Designation }>(`/designations/${id}`, {
    method: "PATCH",
    body,
  })
  return data.designation
}

export async function deleteDesignation(id: string) {
  await apiClient<undefined>(`/designations/${id}`, { method: "DELETE" })
}

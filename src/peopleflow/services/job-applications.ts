import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type { Paginated } from "@hr/types/organization"
import type { JobApplication, JobApplicationListQuery } from "@hr/types/careers"

export const jobApplicationKeys = {
  all: ["job-applications"] as const,
  list: (query: JobApplicationListQuery) => ["job-applications", query] as const,
  detail: (id: string) => ["job-application", id] as const,
}

export async function listJobApplications(query: JobApplicationListQuery = {}) {
  return apiClient<Paginated<JobApplication>>(`/job-applications${toQueryString(query)}`)
}

export async function getJobApplication(id: string) {
  const data = await apiClient<{ application: JobApplication }>(`/job-applications/${id}`)
  return data.application
}

export async function updateJobApplication(
  id: string,
  body: { status?: JobApplication["status"]; convertToWorkflow?: boolean; notes?: string }
) {
  const data = await apiClient<{ application: JobApplication }>(`/job-applications/${id}`, {
    method: "PATCH",
    body,
  })
  return data.application
}

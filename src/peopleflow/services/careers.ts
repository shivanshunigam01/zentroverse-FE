import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type { Paginated } from "@hr/types/organization"
import type { PublicCareerJob, PublicCareerListQuery } from "@hr/types/careers"

export const careerKeys = {
  list: (query: PublicCareerListQuery) => ["public-careers", query] as const,
  job: (id: string) => ["public-careers", "job", id] as const,
}

export async function listPublicCareers(query: PublicCareerListQuery = {}) {
  return apiClient<Paginated<PublicCareerJob>>(`/public/careers${toQueryString(query)}`, {
    skipAuth: true,
    skipRefresh: true,
  })
}

export async function getPublicCareer(mandateId: string) {
  const data = await apiClient<{ job: PublicCareerJob }>(
    `/public/careers/${encodeURIComponent(mandateId)}`,
    { skipAuth: true, skipRefresh: true }
  )
  return data.job
}

export async function applyToPublicCareer(mandateId: string, formData: FormData) {
  return apiClient<{
    applicationId: string
    applicationNumber: string
    aiInterview?: { interviewLink: string; expiresAt: string } | null
  }>(
    `/public/careers/${encodeURIComponent(mandateId)}/apply`,
    { method: "POST", body: formData, skipAuth: true, skipRefresh: true }
  )
}

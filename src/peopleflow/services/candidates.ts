import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type { Paginated } from "@hr/types/organization"
import type { CandidateListQuery, ConsultancyCandidate } from "@hr/types/candidates"

export const candidateKeys = {
  all: ["consultancy-candidates"] as const,
  list: (query: CandidateListQuery) => ["consultancy-candidates", query] as const,
  detail: (id: string) => ["consultancy-candidate", id] as const,
}

export type CandidatePayload = {
  firstName: string
  lastName: string
  email: string
  phone?: string
  resumeUrl?: string
  currentCompany?: string
  currentDesignation?: string
  totalExperience?: number
  relevantExperience?: number
  currentCTC?: number
  expectedCTC?: number
  noticePeriod?: string
  currentLocation?: string
  preferredLocations?: string[]
  skills?: string[]
  qualifications?: string[]
  source?: ConsultancyCandidate["source"]
  status?: ConsultancyCandidate["status"]
}

export async function listConsultancyCandidates(query: CandidateListQuery = {}) {
  return apiClient<Paginated<ConsultancyCandidate>>(`/candidates${toQueryString(query)}`)
}

export async function getConsultancyCandidate(id: string) {
  const data = await apiClient<{ candidate: ConsultancyCandidate }>(`/candidates/${id}`)
  return data.candidate
}

export async function createConsultancyCandidate(body: CandidatePayload) {
  const data = await apiClient<{ candidate: ConsultancyCandidate }>("/candidates", {
    method: "POST",
    body,
  })
  return data.candidate
}

export async function updateConsultancyCandidate(id: string, body: Partial<CandidatePayload>) {
  const data = await apiClient<{ candidate: ConsultancyCandidate }>(`/candidates/${id}`, {
    method: "PATCH",
    body,
  })
  return data.candidate
}

export async function deleteConsultancyCandidate(id: string) {
  await apiClient<undefined>(`/candidates/${id}`, { method: "DELETE" })
}

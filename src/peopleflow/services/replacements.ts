import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type { ReplacementReason, ReplacementStatus } from "@hr/constants/replacements"
import type { Paginated } from "@hr/types/organization"
import type { ReplacementCase, ReplacementListQuery } from "@hr/types/replacements"

export const replacementKeys = {
  all: ["replacements"] as const,
  list: (query: ReplacementListQuery) => ["replacements", query] as const,
  detail: (id: string) => ["replacement", id] as const,
}

export type ReplacementPayload = {
  candidateId?: string
  joiningId: string
  mandateId?: string
  clientId?: string
  replacementReason: ReplacementReason
  replacementRequestedDate?: string
  status?: ReplacementStatus
  replacementCandidateId?: string
  closedAt?: string
  exclusions?: Record<string, boolean>
  manualOverride?: boolean
  eligibilityEvidenceUrl?: string
  eligibilityReviewNotes?: string
  remarks?: string
}

export async function listReplacements(query: ReplacementListQuery = {}) {
  return apiClient<Paginated<ReplacementCase>>(`/replacements${toQueryString(query)}`)
}

export async function getReplacement(id: string) {
  const data = await apiClient<{ replacement: ReplacementCase }>(`/replacements/${id}`)
  return data.replacement
}

export async function createReplacement(body: ReplacementPayload) {
  const data = await apiClient<{ replacement: ReplacementCase }>("/replacements", {
    method: "POST",
    body,
  })
  return data.replacement
}

export async function updateReplacement(id: string, body: Partial<ReplacementPayload>) {
  const data = await apiClient<{ replacement: ReplacementCase }>(`/replacements/${id}`, {
    method: "PATCH",
    body,
  })
  return data.replacement
}

export async function deleteReplacement(id: string) {
  await apiClient<undefined>(`/replacements/${id}`, { method: "DELETE" })
}

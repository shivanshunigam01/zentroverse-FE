import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type { Paginated } from "@hr/types/organization"
import type { CandidateConsent, ConsentListQuery } from "@hr/types/consents"

export const consentKeys = {
  all: ["consents"] as const,
  list: (query: ConsentListQuery) => ["consents", query] as const,
  detail: (id: string) => ["consent", id] as const,
}

export type ConsentPayload = {
  candidateId: string
  mandateId: string
  consentGiven?: boolean
  consentStatement?: string
  consentVersion?: string
  candidateConfirmed?: boolean
  consentDate?: string
  consentMethod?: CandidateConsent["consentMethod"]
  consentPurpose?: CandidateConsent["consentPurpose"]
  consentDocument?: string | { fileUrl: string; fileName?: string } | null
  expiryDate?: string
  withdrawnAt?: string | null
}

export async function listConsents(query: ConsentListQuery = {}) {
  return apiClient<Paginated<CandidateConsent>>(`/consents${toQueryString(query)}`)
}

export async function getConsent(id: string) {
  const data = await apiClient<{ consent: CandidateConsent }>(`/consents/${id}`)
  return data.consent
}

export async function createConsent(body: ConsentPayload) {
  const data = await apiClient<{ consent: CandidateConsent }>("/consents", {
    method: "POST",
    body,
  })
  return data.consent
}

export async function updateConsent(id: string, body: Partial<ConsentPayload>) {
  const data = await apiClient<{ consent: CandidateConsent }>(`/consents/${id}`, {
    method: "PATCH",
    body,
  })
  return data.consent
}

export async function deleteConsent(id: string) {
  await apiClient<undefined>(`/consents/${id}`, { method: "DELETE" })
}

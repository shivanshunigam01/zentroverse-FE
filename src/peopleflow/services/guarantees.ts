import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type { GuaranteeMilestoneStatus, RetentionStatus } from "@hr/constants/guarantees"
import type { Paginated } from "@hr/types/organization"
import type { GuaranteeFollowUp, GuaranteeListQuery } from "@hr/types/guarantees"

export const guaranteeKeys = {
  all: ["guarantees"] as const,
  list: (query: GuaranteeListQuery) => ["guarantees", query] as const,
  detail: (id: string) => ["guarantee", id] as const,
}

export type GuaranteeMilestonePayload = {
  status?: GuaranteeMilestoneStatus
  completedAt?: string
  clientFeedback?: string
  candidateFeedback?: string
}

export type GuaranteePayload = {
  candidateId?: string
  joiningId: string
  mandateId?: string
  clientId?: string
  joiningDate?: string
  guaranteeStartDate?: string
  guaranteeEndDate?: string
  milestone30?: GuaranteeMilestonePayload
  milestone60?: GuaranteeMilestonePayload
  milestone90?: GuaranteeMilestonePayload
  retentionStatus?: RetentionStatus
}

export async function listGuarantees(query: GuaranteeListQuery = {}) {
  return apiClient<Paginated<GuaranteeFollowUp>>(`/guarantees${toQueryString(query)}`)
}

export async function getGuarantee(id: string) {
  const data = await apiClient<{ guarantee: GuaranteeFollowUp }>(`/guarantees/${id}`)
  return data.guarantee
}

export async function createGuarantee(body: GuaranteePayload) {
  const data = await apiClient<{ guarantee: GuaranteeFollowUp }>("/guarantees", {
    method: "POST",
    body,
  })
  return data.guarantee
}

export async function updateGuarantee(id: string, body: Partial<GuaranteePayload>) {
  const data = await apiClient<{ guarantee: GuaranteeFollowUp }>(`/guarantees/${id}`, {
    method: "PATCH",
    body,
  })
  return data.guarantee
}

export async function deleteGuarantee(id: string) {
  await apiClient<undefined>(`/guarantees/${id}`, { method: "DELETE" })
}

import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type {
  FollowUpCandidateStatus,
  FollowUpRiskLevel,
  FollowUpType,
} from "@hr/constants/follow-ups"
import type { Paginated } from "@hr/types/organization"
import type { FollowUpListQuery, PreJoiningFollowUp } from "@hr/types/follow-ups"

export const followUpKeys = {
  all: ["follow-ups"] as const,
  list: (query: FollowUpListQuery) => ["follow-ups", query] as const,
  detail: (id: string) => ["follow-up", id] as const,
}

export type FollowUpPayload = {
  candidateId?: string
  offerId: string
  followUpDate?: string
  followUpType?: FollowUpType
  candidateStatus?: FollowUpCandidateStatus
  joiningProbability?: number
  riskLevel?: FollowUpRiskLevel
  remarks?: string
  nextFollowUpDate?: string
  createdBy?: string
}

export async function listFollowUps(query: FollowUpListQuery = {}) {
  return apiClient<Paginated<PreJoiningFollowUp>>(`/follow-ups${toQueryString(query)}`)
}

export async function getFollowUp(id: string) {
  const data = await apiClient<{ followUp: PreJoiningFollowUp }>(`/follow-ups/${id}`)
  return data.followUp
}

export async function createFollowUp(body: FollowUpPayload) {
  const data = await apiClient<{ followUp: PreJoiningFollowUp }>("/follow-ups", {
    method: "POST",
    body,
  })
  return data.followUp
}

export async function updateFollowUp(id: string, body: Partial<FollowUpPayload>) {
  const data = await apiClient<{ followUp: PreJoiningFollowUp }>(`/follow-ups/${id}`, {
    method: "PATCH",
    body,
  })
  return data.followUp
}

export async function deleteFollowUp(id: string) {
  await apiClient<undefined>(`/follow-ups/${id}`, { method: "DELETE" })
}

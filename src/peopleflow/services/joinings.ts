import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type { JoiningConfirmationStatus } from "@hr/constants/joinings"
import type { Paginated } from "@hr/types/organization"
import type { Joining, JoiningListQuery } from "@hr/types/joinings"

export const joiningKeys = {
  all: ["joinings"] as const,
  list: (query: JoiningListQuery) => ["joinings", query] as const,
  detail: (id: string) => ["joining", id] as const,
}

export type JoiningPayload = {
  candidateId?: string
  mandateId?: string
  offerId: string
  clientId?: string
  joiningDate?: string
  status?: JoiningConfirmationStatus
  confirmedBy?: string
  confirmationDate?: string
  remarks?: string
}

export async function listJoinings(query: JoiningListQuery = {}) {
  return apiClient<Paginated<Joining>>(`/joinings${toQueryString(query)}`)
}

export async function getJoining(id: string) {
  const data = await apiClient<{ joining: Joining }>(`/joinings/${id}`)
  return data.joining
}

export async function createJoining(body: JoiningPayload) {
  const data = await apiClient<{ joining: Joining }>("/joinings", {
    method: "POST",
    body,
  })
  return data.joining
}

export async function updateJoining(id: string, body: Partial<JoiningPayload>) {
  const data = await apiClient<{ joining: Joining }>(`/joinings/${id}`, {
    method: "PATCH",
    body,
  })
  return data.joining
}

export async function deleteJoining(id: string) {
  await apiClient<undefined>(`/joinings/${id}`, { method: "DELETE" })
}

import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type { JoiningStatus, OfferStatus } from "@hr/constants/offers"
import type { Paginated } from "@hr/types/organization"
import type { Offer, OfferListQuery } from "@hr/types/offers"

export const offerKeys = {
  all: ["offers"] as const,
  list: (query: OfferListQuery) => ["offers", query] as const,
  detail: (id: string) => ["offer", id] as const,
}

export type OfferPayload = {
  candidateId?: string
  mandateId?: string
  submissionId: string
  selectedDate?: string
  offeredDesignation: string
  offeredCTC: number
  offerDate?: string
  offerStatus?: OfferStatus
  expectedJoiningDate?: string
  actualJoiningDate?: string
  joiningStatus?: JoiningStatus
  remarks?: string
}

export async function listOffers(query: OfferListQuery = {}) {
  return apiClient<Paginated<Offer>>(`/offers${toQueryString(query)}`)
}

export async function getOffer(id: string) {
  const data = await apiClient<{ offer: Offer }>(`/offers/${id}`)
  return data.offer
}

export async function createOffer(body: OfferPayload) {
  const data = await apiClient<{ offer: Offer }>("/offers", {
    method: "POST",
    body,
  })
  return data.offer
}

export async function updateOffer(id: string, body: Partial<OfferPayload>) {
  const data = await apiClient<{ offer: Offer }>(`/offers/${id}`, {
    method: "PATCH",
    body,
  })
  return data.offer
}

export async function deleteOffer(id: string) {
  await apiClient<undefined>(`/offers/${id}`, { method: "DELETE" })
}

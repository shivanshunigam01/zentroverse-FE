import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type { Paginated } from "@hr/types/organization"
import type { AgreementListQuery, ClientAgreement } from "@hr/types/agreements"

export const agreementKeys = {
  all: ["agreements"] as const,
  list: (query: AgreementListQuery) => ["agreements", query] as const,
  detail: (id: string) => ["agreement", id] as const,
}

export type AgreementPayload = {
  clientId: string
  effectiveDate: string
  expiryDate?: string
  signedDate?: string
  commercialTerms?: {
    recruitmentFee?: number
    feeType?: ClientAgreement["commercialTerms"]["feeType"]
    paymentTermsDays?: number
    gstRatePercent?: number
    gstSplitMode?: string 
  }
  ownershipPeriodMonths?: number
  duplicateNotificationDays?: number
  replacementPeriodDays?: number
  status?: ClientAgreement["status"]
  signedDocument?: string | { fileUrl: string; fileName?: string } | null
  agreementText?: string
  additionalTerms?: string
  clientSignature?: { name: string; title?: string; email: string; typedName: string; consentConfirmed: true }
  agencySignatureConfirmed?: true
}

export async function listAgreements(query: AgreementListQuery = {}) {
  return apiClient<Paginated<ClientAgreement>>(`/agreements${toQueryString(query)}`)
}

export async function getAgreement(id: string) {
  const data = await apiClient<{ agreement: ClientAgreement }>(`/agreements/${id}`)
  return data.agreement
}

export async function createAgreement(body: AgreementPayload) {
  const data = await apiClient<{ agreement: ClientAgreement }>("/agreements", {
    method: "POST",
    body,
  })
  return data.agreement
}

export async function updateAgreement(id: string, body: Partial<AgreementPayload>) {
  const data = await apiClient<{ agreement: ClientAgreement }>(`/agreements/${id}`, {
    method: "PATCH",
    body,
  })
  return data.agreement
}

export async function deleteAgreement(id: string) {
  await apiClient<undefined>(`/agreements/${id}`, { method: "DELETE" })
}

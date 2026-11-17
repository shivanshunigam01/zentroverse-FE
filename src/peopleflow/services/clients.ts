import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type { Paginated } from "@hr/types/organization"
import type { Client, ClientListQuery } from "@hr/types/clients"

export const clientKeys = {
  all: ["clients"] as const,
  list: (query: ClientListQuery) => ["clients", query] as const,
  detail: (id: string) => ["client", id] as const,
}

export type ClientPayload = {
  companyName: string
  legalEntityName?: string
  industry?: string
  website?: string
  GSTNumber?: string
  PANNumber?: string
  registeredAddress?: string
  city?: string
  state?: string
  country?: string
  contactPersons?: Array<{
    name: string
    designation?: string
    email?: string
    phone?: string
  }>
  status?: Client["status"]
  onboardingStatus?: Client["onboardingStatus"]
  KYCStatus?: Client["KYCStatus"]
  kycEvidence?: Array<{
    id?: string
    documentType: string
    fileName?: string
    evidenceUrl: string
    status?: "PENDING" | "VERIFIED" | "REJECTED"
    reviewNotes?: string
  }>
  invoiceSubmissionProcess?: string
  purchaseOrderRequired?: boolean
  purchaseOrderRequirements?: string
  vendorCode?: string
  paymentCycleDays?: number
  authorizedSignatory?: string
  escalationContact?: string
  termsApproved?: boolean
  termsApprovedAt?: string
  notes?: string
}

export async function listClients(query: ClientListQuery = {}) {
  return apiClient<Paginated<Client>>(`/clients${toQueryString(query)}`)
}

export async function getClient(id: string) {
  const data = await apiClient<{ client: Client }>(`/clients/${id}`)
  return data.client
}

export async function createClient(body: ClientPayload) {
  const data = await apiClient<{ client: Client }>("/clients", {
    method: "POST",
    body,
  })
  return data.client
}

export async function updateClient(id: string, body: Partial<ClientPayload>) {
  const data = await apiClient<{ client: Client }>(`/clients/${id}`, {
    method: "PATCH",
    body,
  })
  return data.client
}

export async function deleteClient(id: string) {
  await apiClient<undefined>(`/clients/${id}`, { method: "DELETE" })
}

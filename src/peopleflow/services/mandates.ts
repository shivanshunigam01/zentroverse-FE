import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type { Paginated } from "@hr/types/organization"
import type { MandateListQuery, RecruitmentMandate } from "@hr/types/mandates"

export const mandateKeys = {
  all: ["mandates"] as const,
  list: (query: MandateListQuery) => ["mandates", query] as const,
  detail: (id: string) => ["mandate", id] as const,
}

export type MandatePayload = {
  clientId: string
  agreementId: string
  clientApproval?: {
    name?: string
    title?: string
    email?: string
    typedName?: string
    approvedAt?: string
    evidenceUrl?: string
    consentConfirmed?: boolean
  }
  position: string
  department?: string
  employmentType?: string
  vacancies?: number
  location?: string
  workMode?: RecruitmentMandate["workMode"]
  reportingTo?: string
  experience?: { minimum?: number; maximum?: number }
  salary?: { minimum?: number; maximum?: number; currency?: string; fixedPercent?: number | null; variablePercent?: number | null }
  teamSize?: string
  travelRequirement?: string
  workingDaysHours?: string
  qualifications?: string[]
  skills?: string[]
  mustHaveSkills?: string[]
  preferredSkills?: string[]
  responsibilities?: string[]
  criticalRequirements?: string[]
  interviewProcess?: string[]
  assignedRecruiters?: string[]
  recruitmentFee?: number
  feeType?: RecruitmentMandate["feeType"]
  replacementPeriodDays?: number
  paymentTermsDays?: number
  targetJoiningDate?: string
  exclusivity?: boolean
  priority?: RecruitmentMandate["priority"]
  status?: RecruitmentMandate["status"]
  isPublic?: boolean
}

export async function listMandates(query: MandateListQuery = {}) {
  return apiClient<Paginated<RecruitmentMandate>>(`/mandates${toQueryString(query)}`)
}

export async function getMandate(id: string) {
  const data = await apiClient<{ mandate: RecruitmentMandate }>(`/mandates/${id}`)
  return data.mandate
}

export async function createMandate(body: MandatePayload) {
  const data = await apiClient<{ mandate: RecruitmentMandate }>("/mandates", {
    method: "POST",
    body,
  })
  return data.mandate
}

export async function updateMandate(id: string, body: Partial<MandatePayload>) {
  const data = await apiClient<{ mandate: RecruitmentMandate }>(`/mandates/${id}`, {
    method: "PATCH",
    body,
  })
  return data.mandate
}

export async function deleteMandate(id: string) {
  await apiClient<undefined>(`/mandates/${id}`, { method: "DELETE" })
}

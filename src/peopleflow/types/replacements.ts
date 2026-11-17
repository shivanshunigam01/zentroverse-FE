import type { ReplacementReason, ReplacementStatus } from "@hr/constants/replacements"

export type ReplacementCandidateRef = {
  id: string
  name: string
  email: string
  candidateNumber: string
}

export type ReplacementJoiningRef = {
  id: string
  joiningDate: string
  status: string
}

export type ReplacementMandateRef = {
  id: string
  mandateNumber: string
  position: string
  status: string
}

export type ReplacementClientRef = {
  id: string
  companyName: string
}

export type ReplacementCase = {
  id: string
  organizationId: string
  candidateId: string
  candidate: ReplacementCandidateRef | null
  mandateId: string
  mandate: ReplacementMandateRef | null
  clientId: string
  client: ReplacementClientRef | null
  joiningId: string
  joining: ReplacementJoiningRef | null
  replacementReason: ReplacementReason
  replacementReasonLabel: string
  replacementRequestedDate: string
  status: ReplacementStatus
  statusLabel: string
  replacementCandidateId: string
  replacementCandidate: ReplacementCandidateRef | null
  eligibilityResult: string
  eligibilityResultLabel: string
  eligibilityReasons: string[]
  eligibilityBasis: {
    agreementNumber: string
    agreementVerified: boolean
    replacementPeriodDays: number | null
    guaranteeEndDate: string
    guaranteeRecordMatches: boolean
    invoicePaymentStatus: "PAID_ON_TIME" | "LATE" | "PENDING" | "NO_INVOICE" | "UNKNOWN"
    priorFreeReplacements: number
    evaluatedAt: string
    evaluatedBy: string
    evidenceUrl: string
    reviewNotes: string
  }
  exclusions: Record<string, boolean>
  manualOverride: boolean
  freeReplacement: boolean
  closedAt: string
  remarks: string
  createdAt: string
  updatedAt: string
}

export type ReplacementListQuery = {
  search?: string
  candidateId?: string
  joiningId?: string
  mandateId?: string
  clientId?: string
  status?: ReplacementStatus
  page?: number
  limit?: number
}

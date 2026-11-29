import type {
  CandidateConsentMethod,
  CandidateConsentPurpose,
  ConsentRecordStatus,
} from "@hr/constants/candidates"

export type ConsentCandidateRef = {
  id: string
  name: string
  email: string
  candidateNumber: string
}

export type ConsentMandateRef = {
  id: string
  mandateNumber: string
  position: string
  status: string
}

export type CandidateConsent = {
  id: string
  organizationId: string
  candidateId: string
  candidate: ConsentCandidateRef | null
  mandateId: string
  mandate: ConsentMandateRef | null
  consentGiven: boolean
  consentStatement: string
  consentVersion: string
  candidateConfirmed: boolean
  consentDate: string
  consentMethod: CandidateConsentMethod
  consentMethodLabel: string
  consentPurpose: CandidateConsentPurpose
  consentPurposeLabel: string
  consentDocument: { fileUrl: string; fileName: string } | null
  expiryDate: string
  withdrawnAt: string
  status: ConsentRecordStatus
  createdBy: { id: string; name: string; email: string; role: string } | null
  createdAt: string
  updatedAt: string
}

export type ConsentListQuery = {
  search?: string
  candidateId?: string
  mandateId?: string
  consentGiven?: "true" | "false"
  page?: number
  limit?: number
}

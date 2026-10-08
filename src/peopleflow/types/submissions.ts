import type {
  SubmissionDuplicateStatus,
  SubmissionStatus,
} from "@hr/constants/submissions"

export type SubmissionCandidateRef = {
  id: string
  name: string
  email: string
  candidateNumber: string
}

export type SubmissionClientRef = {
  id: string
  companyName: string
  status: string
}

export type SubmissionMandateRef = {
  id: string
  mandateNumber: string
  position: string
  status: string
}

export type SubmissionEvaluationRef = {
  id: string
  totalScore: number
  recommendation: string
}

export type SubmissionUserRef = {
  id: string
  name: string
  email: string
  role: string
}

export type CandidateSubmission = {
  id: string
  organizationId: string
  candidateId: string
  candidate: SubmissionCandidateRef | null
  clientId: string
  client: SubmissionClientRef | null
  mandateId: string
  mandate: SubmissionMandateRef | null
  evaluationId: string
  evaluation: SubmissionEvaluationRef | null
  submittedById: string
  submittedBy: SubmissionUserRef | null
  submittedAt: string
  ownershipStartDate: string
  ownershipEndDate: string
  ownershipStatus: string
  ownershipStatusLabel: string
  fitReasons: string[]
  risksGaps: string[]
  clientAcknowledgement: boolean
  acknowledgementDate: string
  duplicateStatus: SubmissionDuplicateStatus
  duplicateStatusLabel: string
  duplicateEvidence: string
  status: SubmissionStatus
  statusLabel: string
  remarks: string
  createdAt: string
  updatedAt: string
}

export type SubmissionListQuery = {
  search?: string
  candidateId?: string
  clientId?: string
  mandateId?: string
  status?: SubmissionStatus
  duplicateStatus?: SubmissionDuplicateStatus
  page?: number
  limit?: number
}

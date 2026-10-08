import type {
  FollowUpCandidateStatus,
  FollowUpRiskLevel,
  FollowUpType,
} from "@hr/constants/follow-ups"

export type FollowUpCandidateRef = {
  id: string
  name: string
  email: string
  candidateNumber: string
}

export type FollowUpOfferRef = {
  id: string
  offeredDesignation: string
  offerStatus: string
  expectedJoiningDate: string
  joiningStatus: string
}

export type FollowUpUserRef = {
  id: string
  name: string
  email: string
  role: string
}

export type PreJoiningFollowUp = {
  id: string
  organizationId: string
  candidateId: string
  candidate: FollowUpCandidateRef | null
  offerId: string
  offer: FollowUpOfferRef | null
  followUpDate: string
  followUpType: FollowUpType
  followUpTypeLabel: string
  candidateStatus: FollowUpCandidateStatus
  candidateStatusLabel: string
  joiningProbability: number
  riskLevel: FollowUpRiskLevel
  riskLevelLabel: string
  remarks: string
  nextFollowUpDate: string
  createdById: string
  createdBy: FollowUpUserRef | null
  createdAt: string
  updatedAt: string
}

export type FollowUpListQuery = {
  search?: string
  candidateId?: string
  offerId?: string
  followUpType?: FollowUpType
  riskLevel?: FollowUpRiskLevel
  candidateStatus?: FollowUpCandidateStatus
  page?: number
  limit?: number
}

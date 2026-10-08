import type { JoiningStatus, OfferStatus } from "@hr/constants/offers"

export type OfferCandidateRef = {
  id: string
  name: string
  email: string
  candidateNumber: string
}

export type OfferMandateRef = {
  id: string
  mandateNumber: string
  position: string
  status: string
}

export type OfferSubmissionRef = {
  id: string
  status: string
}

export type Offer = {
  id: string
  organizationId: string
  candidateId: string
  candidate: OfferCandidateRef | null
  mandateId: string
  mandate: OfferMandateRef | null
  submissionId: string
  submission: OfferSubmissionRef | null
  selectedDate: string
  offeredDesignation: string
  offeredCTC: number
  offerDate: string
  offerStatus: OfferStatus
  offerStatusLabel: string
  expectedJoiningDate: string
  actualJoiningDate: string
  joiningStatus: JoiningStatus
  joiningStatusLabel: string
  remarks: string
  createdAt: string
  updatedAt: string
}

export type OfferListQuery = {
  search?: string
  candidateId?: string
  mandateId?: string
  submissionId?: string
  offerStatus?: OfferStatus
  joiningStatus?: JoiningStatus
  page?: number
  limit?: number
}

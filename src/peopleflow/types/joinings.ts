import type { JoiningConfirmationStatus } from "@hr/constants/joinings"

export type JoiningCandidateRef = {
  id: string
  name: string
  email: string
  candidateNumber: string
}

export type JoiningMandateRef = {
  id: string
  mandateNumber: string
  position: string
  status: string
}

export type JoiningOfferRef = {
  id: string
  offeredDesignation: string
  offerStatus: string
  expectedJoiningDate: string
  joiningStatus: string
}

export type JoiningClientRef = {
  id: string
  companyName: string
}

export type JoiningUserRef = {
  id: string
  name: string
  email: string
  role: string
}

export type Joining = {
  id: string
  organizationId: string
  candidateId: string
  candidate: JoiningCandidateRef | null
  mandateId: string
  mandate: JoiningMandateRef | null
  offerId: string
  offer: JoiningOfferRef | null
  clientId: string
  client: JoiningClientRef | null
  joiningDate: string
  status: JoiningConfirmationStatus
  statusLabel: string
  confirmedById: string
  confirmedBy: JoiningUserRef | null
  confirmationDate: string
  remarks: string
  createdAt: string
  updatedAt: string
}

export type JoiningListQuery = {
  search?: string
  candidateId?: string
  mandateId?: string
  offerId?: string
  clientId?: string
  status?: JoiningConfirmationStatus
  page?: number
  limit?: number
}

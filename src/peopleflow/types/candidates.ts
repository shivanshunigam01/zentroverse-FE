import type { CandidateSource, CandidateStatus } from "@hr/constants/candidates"

export type ConsultancyCandidate = {
  id: string
  organizationId: string
  candidateNumber: string
  firstName: string
  lastName: string
  name: string
  email: string
  phone: string
  resumeUrl: string
  currentCompany: string
  currentDesignation: string
  totalExperience: number
  relevantExperience: number
  currentCTC: number
  expectedCTC: number
  noticePeriod: string
  currentLocation: string
  preferredLocations: string[]
  skills: string[]
  qualifications: string[]
  source: CandidateSource
  sourceLabel: string
  consent: {
    given: boolean
    date: string | null
    method: string
    statement: string
    version: string
    candidateConfirmed: boolean
  }
  status: CandidateStatus
  statusLabel: string
  createdBy: { id: string; name: string; email: string; role: string } | null
  createdAt: string
  updatedAt: string
}

export type CandidateListQuery = {
  search?: string
  email?: string
  status?: CandidateStatus
  source?: CandidateSource
  skills?: string
  page?: number
  limit?: number
}

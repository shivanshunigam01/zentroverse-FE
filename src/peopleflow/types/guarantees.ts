import type { GuaranteeMilestoneStatus, RetentionStatus } from "@hr/constants/guarantees"

export type GuaranteeCandidateRef = {
  id: string
  name: string
  email: string
  candidateNumber: string
}

export type GuaranteeJoiningRef = {
  id: string
  joiningDate: string
  status: string
}

export type GuaranteeMandateRef = {
  id: string
  mandateNumber: string
  position: string
  status: string
}

export type GuaranteeClientRef = {
  id: string
  companyName: string
}

export type GuaranteeMilestone = {
  status: GuaranteeMilestoneStatus
  statusLabel: string
  completedAt: string
  clientFeedback: string
  candidateFeedback: string
}

export type GuaranteeFollowUp = {
  id: string
  organizationId: string
  candidateId: string
  candidate: GuaranteeCandidateRef | null
  joiningId: string
  joining: GuaranteeJoiningRef | null
  mandateId: string
  mandate: GuaranteeMandateRef | null
  clientId: string
  client: GuaranteeClientRef | null
  joiningDate: string
  guaranteeStartDate: string
  guaranteeEndDate: string
  milestone30: GuaranteeMilestone
  milestone60: GuaranteeMilestone
  milestone90: GuaranteeMilestone
  milestone30Enabled: boolean
  milestone60Enabled: boolean
  milestone90Enabled: boolean
  replacementPeriodDays: number | null
  retentionStatus: RetentionStatus
  retentionStatusLabel: string
  createdAt: string
  updatedAt: string
}

export type GuaranteeListQuery = {
  search?: string
  candidateId?: string
  joiningId?: string
  mandateId?: string
  clientId?: string
  retentionStatus?: RetentionStatus
  page?: number
  limit?: number
}

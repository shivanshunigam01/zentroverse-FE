import type { PipelineStage } from "@hr/constants/pipeline"

export type PipelineCandidateRef = {
  id: string
  name: string
  email: string
  candidateNumber: string
  status: string
}

export type PipelineMandateRef = {
  id: string
  mandateNumber: string
  position: string
  status: string
  clientId: string
}

export type PipelineQuickAction = {
  label: string
  href: string
}

export type PipelineItem = {
  candidateId: string
  candidate: PipelineCandidateRef
  mandateId: string
  mandate: PipelineMandateRef
  stage: PipelineStage
  stageLabel: string
  submissionId: string
  evaluationScore: number | null
  ownershipStatus: string
  quickActions: PipelineQuickAction[]
}

export type PipelineMandateSummary = {
  id: string
  mandateNumber: string
  position: string
  status: string
  clientId: string
}

export type PipelineResponse = {
  mandates: PipelineMandateSummary[]
  stageCounts: Record<PipelineStage, number>
  items: PipelineItem[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export type PipelineListQuery = {
  mandateId?: string
  recruiterId?: string
  stage?: PipelineStage
  search?: string
  page?: number
  limit?: number
}

export type PipelineTransitionPayload = {
  candidateId: string
  mandateId: string
  targetStage: PipelineStage
}

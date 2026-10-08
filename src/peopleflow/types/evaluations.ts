import type {
  EvaluationRecommendation,
  EvaluationScorecard,
  EvaluationScores,
  EvaluationScoringVersion,
} from "@hr/constants/evaluations"

export type EvaluationCandidateRef = {
  id: string
  name: string
  email: string
  candidateNumber: string
}

export type EvaluationMandateRef = {
  id: string
  mandateNumber: string
  position: string
  status: string
}

export type EvaluationRecruiterRef = {
  id: string
  name: string
  email: string
  role: string
}

export type CandidateEvaluation = {
  id: string
  organizationId: string
  candidateId: string
  candidate: EvaluationCandidateRef | null
  mandateId: string
  mandate: EvaluationMandateRef | null
  recruiterId: string
  recruiter: EvaluationRecruiterRef | null
  scoringVersion: EvaluationScoringVersion
  scores: EvaluationScores
  scorecard: EvaluationScorecard
  totalScore: number
  recommendation: EvaluationRecommendation
  recommendationLabel: string
  strengths: string[]
  concerns: string[]
  remarks: string
  evaluatedAt: string
  createdAt: string
  updatedAt: string
}

export type EvaluationListQuery = {
  search?: string
  candidateId?: string
  mandateId?: string
  recruiterId?: string
  recommendation?: EvaluationRecommendation
  page?: number
  limit?: number
}

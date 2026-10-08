import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type {
  EvaluationRecommendation,
  EvaluationScorecard,
  EvaluationScores,
  EvaluationScoringVersion,
} from "@hr/constants/evaluations"
import type { Paginated } from "@hr/types/organization"
import type { CandidateEvaluation, EvaluationListQuery } from "@hr/types/evaluations"

export const evaluationKeys = {
  all: ["evaluations"] as const,
  list: (query: EvaluationListQuery) => ["evaluations", query] as const,
  detail: (id: string) => ["evaluation", id] as const,
}

export type EvaluationPayload = {
  candidateId: string
  mandateId: string
  recruiterId?: string
  scoringVersion?: EvaluationScoringVersion
  scores?: EvaluationScores
  scorecard?: EvaluationScorecard
  recommendation: EvaluationRecommendation
  strengths?: string[]
  concerns?: string[]
  remarks?: string
  evaluatedAt?: string
}

export async function listEvaluations(query: EvaluationListQuery = {}) {
  return apiClient<Paginated<CandidateEvaluation>>(`/evaluations${toQueryString(query)}`)
}

export async function getEvaluation(id: string) {
  const data = await apiClient<{ evaluation: CandidateEvaluation }>(`/evaluations/${id}`)
  return data.evaluation
}

export async function createEvaluation(body: EvaluationPayload) {
  const data = await apiClient<{ evaluation: CandidateEvaluation }>("/evaluations", {
    method: "POST",
    body,
  })
  return data.evaluation
}

export async function updateEvaluation(id: string, body: Partial<EvaluationPayload>) {
  const data = await apiClient<{ evaluation: CandidateEvaluation }>(`/evaluations/${id}`, {
    method: "PATCH",
    body,
  })
  return data.evaluation
}

export async function deleteEvaluation(id: string) {
  await apiClient<undefined>(`/evaluations/${id}`, { method: "DELETE" })
}

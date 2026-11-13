import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type {
  InterviewDecision,
  InterviewStatus,
  InterviewType,
} from "@hr/constants/interviews"
import type { Paginated } from "@hr/types/organization"
import type { Interview, InterviewFeedback, InterviewListQuery } from "@hr/types/interviews"

export const interviewKeys = {
  all: ["interviews"] as const,
  list: (query: InterviewListQuery) => ["interviews", query] as const,
  detail: (id: string) => ["interview", id] as const,
}

export type InterviewPayload = {
  candidateId?: string
  mandateId?: string
  submissionId: string
  round?: number
  interviewType?: InterviewType
  scheduledAt: string
  duration?: number
  interviewers?: string[]
  status?: InterviewStatus
  feedback?: Partial<InterviewFeedback>
  decision?: InterviewDecision | ""
  nextAction?: string
  nextActionDeadline?: string
}

export async function listInterviews(query: InterviewListQuery = {}) {
  return apiClient<Paginated<Interview>>(`/interviews${toQueryString(query)}`)
}

export async function getInterview(id: string) {
  const data = await apiClient<{ interview: Interview }>(`/interviews/${id}`)
  return data.interview
}

export async function createInterview(body: InterviewPayload) {
  const data = await apiClient<{ interview: Interview }>("/interviews", {
    method: "POST",
    body,
  })
  return data.interview
}

export async function updateInterview(id: string, body: Partial<InterviewPayload>) {
  const data = await apiClient<{ interview: Interview }>(`/interviews/${id}`, {
    method: "PATCH",
    body,
  })
  return data.interview
}

export async function deleteInterview(id: string) {
  await apiClient<undefined>(`/interviews/${id}`, { method: "DELETE" })
}

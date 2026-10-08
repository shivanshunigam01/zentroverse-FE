import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type {
  SubmissionDuplicateStatus,
  SubmissionStatus,
} from "@hr/constants/submissions"
import type { Paginated } from "@hr/types/organization"
import type { CandidateSubmission, SubmissionListQuery } from "@hr/types/submissions"

export const submissionKeys = {
  all: ["submissions"] as const,
  list: (query: SubmissionListQuery) => ["submissions", query] as const,
  detail: (id: string) => ["submission", id] as const,
}

export type SubmissionPayload = {
  candidateId: string
  clientId?: string
  mandateId: string
  evaluationId?: string | null
  submittedBy?: string
  submittedAt?: string
  ownershipStartDate?: string
  ownershipEndDate?: string
  fitReasons?: string[]
  risksGaps?: string[]
  clientAcknowledgement?: boolean
  acknowledgementDate?: string
  duplicateStatus?: SubmissionDuplicateStatus
  duplicateEvidence?: string
  status?: SubmissionStatus
  remarks?: string
}

export async function listSubmissions(query: SubmissionListQuery = {}) {
  return apiClient<Paginated<CandidateSubmission>>(`/submissions${toQueryString(query)}`)
}

export async function getSubmission(id: string) {
  const data = await apiClient<{ submission: CandidateSubmission }>(`/submissions/${id}`)
  return data.submission
}

export async function createSubmission(body: SubmissionPayload) {
  const data = await apiClient<{ submission: CandidateSubmission }>("/submissions", {
    method: "POST",
    body,
  })
  return data.submission
}

export async function updateSubmission(id: string, body: Partial<SubmissionPayload>) {
  const data = await apiClient<{ submission: CandidateSubmission }>(`/submissions/${id}`, {
    method: "PATCH",
    body,
  })
  return data.submission
}

export async function deleteSubmission(id: string) {
  await apiClient<undefined>(`/submissions/${id}`, { method: "DELETE" })
}

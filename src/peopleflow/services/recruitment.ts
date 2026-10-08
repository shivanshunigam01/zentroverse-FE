import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type { Paginated } from "@hr/types/organization"
import type {
  ApplyInput,
  BoardQuery,
  JobWriteInput,
  RecruitmentApplication,
  RecruitmentBoard,
  RecruitmentCandidate,
  RecruitmentJob,
} from "@hr/types/recruitment"

export const recruitmentKeys = {
  all: ["recruitment"] as const,
  board: (query: BoardQuery) => ["recruitment", "board", query] as const,
  jobs: (query: object) => ["recruitment", "jobs", query] as const,
  job: (id: string) => ["recruitment", "job", id] as const,
  candidates: (query: object) => ["recruitment", "candidates", query] as const,
  applications: (query: object) => ["recruitment", "applications", query] as const,
}

export async function getRecruitmentBoard(query: BoardQuery = {}) {
  return apiClient<RecruitmentBoard>(`/recruitment/board${toQueryString(query)}`)
}

export async function listJobs(query: { search?: string; status?: string; page?: number; limit?: number } = {}) {
  return apiClient<Paginated<RecruitmentJob>>(`/recruitment/jobs${toQueryString(query)}`)
}

export async function createJob(body: JobWriteInput) {
  return apiClient<RecruitmentJob>("/recruitment/jobs", { method: "POST", body })
}

export async function updateJob(id: string, body: Partial<JobWriteInput>) {
  return apiClient<RecruitmentJob>(`/recruitment/jobs/${id}`, { method: "PATCH", body })
}

export async function deleteJob(id: string) {
  return apiClient<void>(`/recruitment/jobs/${id}`, { method: "DELETE" })
}

export async function listCandidates(query: { search?: string; page?: number; limit?: number } = {}) {
  return apiClient<Paginated<RecruitmentCandidate>>(`/recruitment/candidates${toQueryString(query)}`)
}

export async function createApplication(body: ApplyInput) {
  return apiClient<RecruitmentApplication>("/recruitment/applications", { method: "POST", body })
}

export async function updateApplication(
  id: string,
  body: { stage?: string; notes?: string; sortOrder?: number }
) {
  return apiClient<RecruitmentApplication>(`/recruitment/applications/${id}`, {
    method: "PATCH",
    body,
  })
}

export async function getApplication(id: string) {
  return apiClient<RecruitmentApplication>(`/recruitment/applications/${id}`)
}

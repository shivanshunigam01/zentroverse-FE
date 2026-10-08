import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type {
  AiInterviewConfig,
  AiInterviewListQuery,
  AiInterviewSession,
} from "@hr/types/ai-interviews"
import type { AiInterview } from "@hr/types/ai-interviews"
import type { Paginated } from "@hr/types/organization"
import type { AiInterviewResult } from "@hr/constants/ai-interviews"

export const aiInterviewKeys = {
  all: ["ai-interviews"] as const,
  list: (query: AiInterviewListQuery) => ["ai-interviews", query] as const,
  detail: (id: string) => ["ai-interview", id] as const,
  config: ["ai-interview-config"] as const,
  session: (token: string) => ["ai-interview-session", token] as const,
}

export async function listAiInterviews(query: AiInterviewListQuery = {}) {
  return apiClient<Paginated<AiInterview>>(`/ai-interviews${toQueryString(query)}`)
}

export async function getAiInterview(id: string) {
  const data = await apiClient<{ interview: AiInterview }>(`/ai-interviews/${id}`)
  return data.interview
}

export async function createAiInterviewForApplication(applicationId: string) {
  const data = await apiClient<{ interview: AiInterview }>(
    `/job-applications/${applicationId}/create-ai-interview`,
    { method: "POST" }
  )
  return data.interview
}

export async function resendAiInterviewInvitation(id: string) {
  const data = await apiClient<{ interview: AiInterview }>(`/ai-interviews/${id}/resend`, {
    method: "POST",
  })
  return data.interview
}

export async function regenerateAiInterviewLink(id: string) {
  const data = await apiClient<{ interview: AiInterview }>(
    `/ai-interviews/${id}/regenerate-link`,
    { method: "POST" }
  )
  return data.interview
}

export async function overrideAiInterviewResult(
  id: string,
  body: { result: "PASSED" | "FAILED"; reason?: string }
) {
  const data = await apiClient<{ interview: AiInterview }>(
    `/ai-interviews/${id}/override-result`,
    { method: "PATCH", body }
  )
  return data.interview
}

export async function getAiInterviewConfig() {
  const data = await apiClient<{ config: AiInterviewConfig }>("/ai-interviews/config")
  return data.config
}

export async function updateAiInterviewConfig(body: Partial<AiInterviewConfig>) {
  const data = await apiClient<{ config: AiInterviewConfig }>("/ai-interviews/config", {
    method: "PATCH",
    body,
  })
  return data.config
}

export async function getPublicAiInterview(token: string) {
  return apiClient<AiInterviewSession>(`/ai-interviews/token/${token}`, {
    skipAuth: true,
    skipRefresh: true,
  })
}

export async function startPublicAiInterview(token: string) {
  return apiClient<AiInterviewSession>(`/ai-interviews/token/${token}/start`, {
    method: "POST",
    skipAuth: true,
    skipRefresh: true,
  })
}

export async function submitPublicAiInterviewAnswer(
  token: string,
  body: { questionOrder: number; answer: string; answerMode?: "TEXT" | "VOICE" }
) {
  return apiClient<AiInterviewSession>(`/ai-interviews/token/${token}/answer`, {
    method: "POST",
    body,
    skipAuth: true,
    skipRefresh: true,
  })
}

export async function completePublicAiInterview(token: string) {
  return apiClient<AiInterviewSession>(`/ai-interviews/token/${token}/complete`, {
    method: "POST",
    skipAuth: true,
    skipRefresh: true,
  })
}

export type { AiInterviewResult }

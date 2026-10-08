import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type {
  PipelineListQuery,
  PipelineResponse,
  PipelineTransitionPayload,
} from "@hr/types/pipeline"
import type { PipelineStage } from "@hr/constants/pipeline"

export const pipelineKeys = {
  all: ["pipeline"] as const,
  list: (query: PipelineListQuery) => ["pipeline", query] as const,
}

export async function getMandatePipeline(query: PipelineListQuery = {}) {
  return apiClient<PipelineResponse>(`/pipeline${toQueryString(query)}`)
}

export async function transitionPipelineStage(body: PipelineTransitionPayload) {
  return apiClient<{
    message: string
    currentStage: PipelineStage
    stageLabel: string
  }>("/pipeline/transition", {
    method: "POST",
    body,
  })
}

export const PIPELINE_STAGES = [
  "SOURCED",
  "CONSENT_PENDING",
  "CONSENT_RECEIVED",
  "EVALUATED",
  "SUBMITTED",
  "DUPLICATE_REVIEW",
  "INTERVIEW",
  "OFFER",
  "OFFER_ACCEPTED",
  "JOINED",
  "NOT_JOINED",
  "GUARANTEE",
  "REPLACEMENT",
  "CLOSED",
] as const

export type PipelineStage = (typeof PIPELINE_STAGES)[number]

export const PIPELINE_STAGE_LABELS: Record<PipelineStage, string> = {
  SOURCED: "Sourced",
  CONSENT_PENDING: "Consent pending",
  CONSENT_RECEIVED: "Consent received",
  EVALUATED: "Evaluated",
  SUBMITTED: "Submitted",
  DUPLICATE_REVIEW: "Duplicate review",
  INTERVIEW: "Interview",
  OFFER: "Offer",
  OFFER_ACCEPTED: "Offer accepted",
  JOINED: "Joined",
  NOT_JOINED: "Not joined",
  GUARANTEE: "Guarantee",
  REPLACEMENT: "Replacement",
  CLOSED: "Closed",
}

export function pipelineStageTone(stage: PipelineStage) {
  if (stage === "JOINED" || stage === "OFFER_ACCEPTED" || stage === "GUARANTEE") {
    return "success" as const
  }
  if (stage === "DUPLICATE_REVIEW" || stage === "CONSENT_PENDING" || stage === "NOT_JOINED") {
    return "warning" as const
  }
  if (stage === "REPLACEMENT" || stage === "CLOSED") {
    return "danger" as const
  }
  if (stage === "INTERVIEW" || stage === "OFFER" || stage === "SUBMITTED") {
    return "brand" as const
  }
  return "muted" as const
}

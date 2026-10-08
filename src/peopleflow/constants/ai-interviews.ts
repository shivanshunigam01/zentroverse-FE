export const AI_INTERVIEW_STATUSES = [
  "SCHEDULED",
  "IN_PROGRESS",
  "COMPLETED",
  "EXPIRED",
  "CANCELLED",
] as const
export type AiInterviewStatus = (typeof AI_INTERVIEW_STATUSES)[number]

export const AI_INTERVIEW_STATUS_LABELS: Record<AiInterviewStatus, string> = {
  SCHEDULED: "Scheduled",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  EXPIRED: "Expired",
  CANCELLED: "Cancelled",
}

export const AI_INTERVIEW_RESULTS = ["PENDING", "PASSED", "FAILED"] as const
export type AiInterviewResult = (typeof AI_INTERVIEW_RESULTS)[number]

export const AI_INTERVIEW_RESULT_LABELS: Record<AiInterviewResult, string> = {
  PENDING: "Pending",
  PASSED: "Passed",
  FAILED: "Failed",
}

export const AI_INTERVIEW_MODES = ["TEXT", "VOICE", "BOTH"] as const
export type AiInterviewMode = (typeof AI_INTERVIEW_MODES)[number]

export const AI_INTERVIEW_MODE_LABELS: Record<AiInterviewMode, string> = {
  TEXT: "Text only",
  VOICE: "Voice only",
  BOTH: "Text and voice",
}

export function aiInterviewStatusTone(status: AiInterviewStatus) {
  switch (status) {
    case "COMPLETED":
      return "success" as const
    case "IN_PROGRESS":
      return "brand" as const
    case "EXPIRED":
    case "CANCELLED":
      return "danger" as const
    default:
      return "default" as const
  }
}

export function aiInterviewResultTone(result: AiInterviewResult) {
  switch (result) {
    case "PASSED":
      return "success" as const
    case "FAILED":
      return "danger" as const
    default:
      return "muted" as const
  }
}

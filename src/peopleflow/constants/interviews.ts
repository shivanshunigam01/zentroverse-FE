export const INTERVIEW_TYPES = ["PHONE", "VIDEO", "IN_PERSON", "ONLINE"] as const

export type InterviewType = (typeof INTERVIEW_TYPES)[number]

export const INTERVIEW_TYPE_LABELS: Record<InterviewType, string> = {
  PHONE: "Phone",
  VIDEO: "Video",
  IN_PERSON: "In person",
  ONLINE: "Online",
}

export const INTERVIEW_STATUSES = [
  "SCHEDULED",
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
  "RESCHEDULED",
] as const

export type InterviewStatus = (typeof INTERVIEW_STATUSES)[number]

export const INTERVIEW_STATUS_LABELS: Record<InterviewStatus, string> = {
  SCHEDULED: "Scheduled",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_SHOW: "No show",
  RESCHEDULED: "Rescheduled",
}

export function interviewStatusTone(status: InterviewStatus) {
  if (status === "COMPLETED") return "success" as const
  if (status === "SCHEDULED" || status === "RESCHEDULED") return "brand" as const
  if (status === "NO_SHOW") return "warning" as const
  return "danger" as const
}

export const INTERVIEW_DECISIONS = ["SELECTED", "NEXT_ROUND", "REJECTED", "ON_HOLD"] as const

export type InterviewDecision = (typeof INTERVIEW_DECISIONS)[number]

export const INTERVIEW_DECISION_LABELS: Record<InterviewDecision, string> = {
  SELECTED: "Selected",
  NEXT_ROUND: "Next round",
  REJECTED: "Rejected",
  ON_HOLD: "On hold",
}

export function interviewDecisionTone(decision: InterviewDecision | "") {
  if (decision === "SELECTED") return "success" as const
  if (decision === "NEXT_ROUND") return "brand" as const
  if (decision === "ON_HOLD") return "warning" as const
  if (decision === "REJECTED") return "danger" as const
  return "muted" as const
}

export const INTERVIEW_FEEDBACK_FIELDS = [
  "technicalScore",
  "communicationScore",
  "cultureFitScore",
  "leadershipScore",
  "compensationFit",
  "joiningRisk",
] as const

export type InterviewFeedbackField = (typeof INTERVIEW_FEEDBACK_FIELDS)[number]

export const INTERVIEW_FEEDBACK_LABELS: Record<InterviewFeedbackField, string> = {
  technicalScore: "Technical",
  communicationScore: "Communication",
  cultureFitScore: "Culture fit",
  leadershipScore: "Leadership",
  compensationFit: "Compensation fit",
  joiningRisk: "Joining risk",
}

export const INTERVIEW_SCORE_MIN = 0
export const INTERVIEW_SCORE_MAX = 10
export const INTERVIEW_DURATION_MIN = 15
export const INTERVIEW_DURATION_MAX = 480
export const INTERVIEW_DURATION_DEFAULT = 60

import type {
  InterviewDecision,
  InterviewFeedbackField,
  InterviewStatus,
  InterviewType,
} from "@hr/constants/interviews"

export type InterviewCandidateRef = {
  id: string
  name: string
  email: string
  candidateNumber: string
}

export type InterviewMandateRef = {
  id: string
  mandateNumber: string
  position: string
  status: string
}

export type InterviewSubmissionRef = {
  id: string
  status: string
}

export type InterviewUserRef = {
  id: string
  name: string
  email: string
  role: string
}

export type InterviewFeedback = Record<InterviewFeedbackField, number> & {
  comments: string
}

export type Interview = {
  id: string
  organizationId: string
  candidateId: string
  candidate: InterviewCandidateRef | null
  mandateId: string
  mandate: InterviewMandateRef | null
  submissionId: string
  submission: InterviewSubmissionRef | null
  round: number
  interviewType: InterviewType
  interviewTypeLabel: string
  scheduledAt: string
  duration: number
  interviewers: InterviewUserRef[]
  interviewerIds: string[]
  status: InterviewStatus
  statusLabel: string
  feedback: InterviewFeedback
  decision: InterviewDecision | ""
  decisionLabel: string
  nextAction: string
  nextActionDeadline: string
  feedbackDeadlineStatus: "CLOSED" | "UPCOMING" | "DUE_TODAY" | "OVERDUE"
  createdAt: string
  updatedAt: string
}

export type InterviewListQuery = {
  search?: string
  candidateId?: string
  mandateId?: string
  submissionId?: string
  status?: InterviewStatus
  interviewType?: InterviewType
  page?: number
  limit?: number
}

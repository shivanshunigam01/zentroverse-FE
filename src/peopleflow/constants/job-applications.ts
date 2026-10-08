import type { JobApplicationStatus } from "@hr/types/careers"

export const JOB_APPLICATION_STATUSES = [
  "APPLIED",
  "RESUME_SCREENING",
  "AI_INTERVIEW_PENDING",
  "AI_INTERVIEW_COMPLETED",
  "AI_INTERVIEW_PASSED",
  "AI_INTERVIEW_FAILED",
  "UNDER_REVIEW",
  "SHORTLISTED",
  "REJECTED",
  "WITHDRAWN",
] as const satisfies readonly JobApplicationStatus[]

export const JOB_APPLICATION_STATUS_LABELS: Record<JobApplicationStatus, string> = {
  APPLIED: "Applied",
  RESUME_SCREENING: "Resume screening",
  AI_INTERVIEW_PENDING: "AI interview pending",
  AI_INTERVIEW_COMPLETED: "AI interview completed",
  AI_INTERVIEW_PASSED: "AI interview passed",
  AI_INTERVIEW_FAILED: "AI interview failed",
  UNDER_REVIEW: "Under review",
  SHORTLISTED: "Shortlisted",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn",
}

export function jobApplicationStatusTone(status: JobApplicationStatus) {
  if (status === "SHORTLISTED" || status === "AI_INTERVIEW_PASSED") return "success" as const
  if (status === "UNDER_REVIEW" || status === "AI_INTERVIEW_PENDING") return "brand" as const
  if (status === "RESUME_SCREENING" || status === "AI_INTERVIEW_COMPLETED") return "warning" as const
  if (status === "REJECTED" || status === "AI_INTERVIEW_FAILED") return "danger" as const
  if (status === "WITHDRAWN") return "muted" as const
  return "default" as const
}

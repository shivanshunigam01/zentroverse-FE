import type { ApplicationStage, JobStatus } from "@hr/types/recruitment"

export const JOB_STATUSES = ["open", "paused", "closed"] as const satisfies readonly JobStatus[]

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  open: "Open",
  paused: "Paused",
  closed: "Closed",
}

export const APPLICATION_STAGES = [
  "applied",
  "screening",
  "interview",
  "technical",
  "hr_round",
  "hired",
  "rejected",
] as const satisfies readonly ApplicationStage[]

export const KANBAN_STAGES = [
  "applied",
  "screening",
  "interview",
  "technical",
  "hr_round",
  "hired",
] as const satisfies readonly Exclude<ApplicationStage, "rejected">[]

export const APPLICATION_STAGE_LABELS: Record<ApplicationStage, string> = {
  applied: "Applied",
  screening: "Screening",
  interview: "Interview",
  technical: "Technical",
  hr_round: "HR Round",
  hired: "Hired",
  rejected: "Rejected",
}

export function jobStatusTone(status: JobStatus) {
  if (status === "open") return "success" as const
  if (status === "paused") return "warning" as const
  return "muted" as const
}

export function stageTone(stage: ApplicationStage) {
  if (stage === "hired") return "success" as const
  if (stage === "rejected") return "danger" as const
  if (stage === "hr_round" || stage === "technical") return "brand" as const
  if (stage === "interview") return "warning" as const
  return "muted" as const
}

export function formatExperience(years: number) {
  if (years <= 0) return "Fresher"
  if (years === 1) return "1 yr"
  return `${years} yrs`
}

export const APPLICATION_DRAG_TYPE = "application/x-peopleflow-application"

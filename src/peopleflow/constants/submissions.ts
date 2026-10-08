export const SUBMISSION_STATUSES = [
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "SHORTLISTED",
  "REJECTED",
  "WITHDRAWN",
] as const

export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number]

export const SUBMISSION_STATUS_LABELS: Record<SubmissionStatus, string> = {
  DRAFT: "Draft",
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under review",
  SHORTLISTED: "Shortlisted",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn",
}

export const SUBMISSION_ACTIVE_STATUSES: readonly SubmissionStatus[] = [
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "SHORTLISTED",
]

export const SUBMISSION_INTRODUCED_STATUSES: readonly SubmissionStatus[] = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "SHORTLISTED",
]

export function isActiveSubmissionStatus(status: SubmissionStatus) {
  return SUBMISSION_ACTIVE_STATUSES.includes(status)
}

export function isIntroducedSubmissionStatus(status: string) {
  return (SUBMISSION_INTRODUCED_STATUSES as readonly string[]).includes(status)
}

export function submissionStatusTone(status: SubmissionStatus) {
  if (status === "SHORTLISTED") return "success" as const
  if (status === "SUBMITTED" || status === "UNDER_REVIEW") return "brand" as const
  if (status === "DRAFT") return "muted" as const
  if (status === "WITHDRAWN") return "warning" as const
  return "danger" as const
}

export const SUBMISSION_DUPLICATE_STATUSES = [
  "NOT_CHECKED",
  "UNIQUE",
  "NOT_DUPLICATE",
  "POSSIBLE_DUPLICATE",
  "CONFIRMED_DUPLICATE",
  "DISPUTED",
] as const

export type SubmissionDuplicateStatus = (typeof SUBMISSION_DUPLICATE_STATUSES)[number]

export const SUBMISSION_DUPLICATE_STATUS_LABELS: Record<SubmissionDuplicateStatus, string> = {
  NOT_CHECKED: "Not checked",
  UNIQUE: "Unique",
  NOT_DUPLICATE: "Not a duplicate",
  POSSIBLE_DUPLICATE: "Possible duplicate",
  CONFIRMED_DUPLICATE: "Confirmed duplicate",
  DISPUTED: "Disputed",
}

export function submissionDuplicateTone(status: SubmissionDuplicateStatus) {
  if (status === "UNIQUE" || status === "NOT_DUPLICATE") return "success" as const
  if (status === "POSSIBLE_DUPLICATE" || status === "DISPUTED") return "warning" as const
  if (status === "CONFIRMED_DUPLICATE") return "danger" as const
  return "muted" as const
}

export const OWNERSHIP_STATUSES = ["ACTIVE", "EXPIRED", "DISPUTED"] as const
export type OwnershipStatus = (typeof OWNERSHIP_STATUSES)[number]

export const OWNERSHIP_STATUS_LABELS: Record<OwnershipStatus, string> = {
  ACTIVE: "Active",
  EXPIRED: "Expired",
  DISPUTED: "Disputed",
}

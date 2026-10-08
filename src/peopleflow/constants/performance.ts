import type {
  GoalStatus,
  PerformanceRating,
  ReviewKind,
  ReviewStatus,
} from "@hr/types/performance"

export type { PerformanceRating }

export const GOAL_STATUSES = ["not_started", "in_progress", "completed", "cancelled"] as const

export const GOAL_STATUS_LABELS: Record<GoalStatus, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
}

export const REVIEW_STATUSES = ["draft", "submitted"] as const

export const REVIEW_STATUS_LABELS: Record<ReviewStatus, string> = {
  draft: "Draft",
  submitted: "Submitted",
}

export const REVIEW_KINDS = ["self", "manager"] as const

export const REVIEW_KIND_LABELS: Record<ReviewKind, string> = {
  self: "Self-review",
  manager: "Manager review",
}

export const PERFORMANCE_RATINGS = [1, 2, 3, 4, 5] as const satisfies readonly PerformanceRating[]

export const PERFORMANCE_RATING_LABELS: Record<PerformanceRating, string> = {
  1: "Needs improvement",
  2: "Developing",
  3: "Meets expectations",
  4: "Exceeds expectations",
  5: "Outstanding",
}

export function goalStatusTone(status: GoalStatus) {
  if (status === "completed") return "success" as const
  if (status === "in_progress") return "brand" as const
  if (status === "cancelled") return "muted" as const
  return "warning" as const
}

export function reviewStatusTone(status: ReviewStatus) {
  if (status === "submitted") return "success" as const
  return "muted" as const
}

export function currentReviewPeriod(date = new Date()) {
  const year = date.getFullYear()
  const quarter = Math.min(4, Math.max(1, Math.ceil((date.getMonth() + 1) / 3)))
  return `${year}-Q${quarter}`
}

export function periodOptions(around = new Date().getFullYear()) {
  const periods: string[] = []
  for (const year of [around - 1, around, around + 1]) {
    for (const quarter of [1, 2, 3, 4]) {
      periods.push(`${year}-Q${quarter}`)
    }
  }
  return periods
}

export function formatPeriod(period: string) {
  const match = period.match(/^(\d{4})-Q([1-4])$/)
  if (!match) return period
  return `Q${match[2]} ${match[1]}`
}

export function formatRating(rating: number | null | undefined) {
  if (typeof rating !== "number") return "—"
  return rating.toFixed(rating % 1 === 0 ? 0 : 1)
}

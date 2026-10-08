import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type {
  CreateGoalInput,
  CreateReviewInput,
  Goal,
  GoalList,
  GoalListQuery,
  PerformanceOverview,
  PerformanceReview,
  ReviewList,
  ReviewListQuery,
  UpdateGoalInput,
  UpdateReviewInput,
} from "@hr/types/performance"

export const performanceKeys = {
  all: ["performance"] as const,
  overview: (employeeId?: string) => ["performance", "overview", employeeId ?? "me"] as const,
  goals: (query: GoalListQuery) => ["performance", "goals", query] as const,
  goal: (id: string) => ["performance", "goal", id] as const,
  reviews: (query: ReviewListQuery) => ["performance", "reviews", query] as const,
  review: (id: string) => ["performance", "review", id] as const,
}

export async function getPerformanceOverview(employeeId?: string) {
  return apiClient<PerformanceOverview>(
    `/performance/overview${toQueryString({ employeeId })}`
  )
}

export async function listGoals(query: GoalListQuery = {}) {
  return apiClient<GoalList>(`/performance/goals${toQueryString(query)}`)
}

export async function getGoal(id: string) {
  return apiClient<Goal>(`/performance/goals/${id}`)
}

export async function createGoal(body: CreateGoalInput) {
  return apiClient<Goal>("/performance/goals", { method: "POST", body })
}

export async function updateGoal(id: string, body: UpdateGoalInput) {
  return apiClient<Goal>(`/performance/goals/${id}`, { method: "PATCH", body })
}

export async function updateGoalProgress(id: string, progress: number) {
  return apiClient<Goal>(`/performance/goals/${id}/progress`, {
    method: "PATCH",
    body: { progress },
  })
}

export async function deleteGoal(id: string) {
  return apiClient<void>(`/performance/goals/${id}`, { method: "DELETE" })
}

export async function listReviews(query: ReviewListQuery = {}) {
  return apiClient<ReviewList>(`/performance/reviews${toQueryString(query)}`)
}

export async function getReview(id: string) {
  return apiClient<PerformanceReview>(`/performance/reviews/${id}`)
}

export async function createReview(body: CreateReviewInput) {
  return apiClient<PerformanceReview>("/performance/reviews", { method: "POST", body })
}

export async function updateReview(id: string, body: UpdateReviewInput) {
  return apiClient<PerformanceReview>(`/performance/reviews/${id}`, { method: "PATCH", body })
}

export async function submitReview(id: string) {
  return apiClient<PerformanceReview>(`/performance/reviews/${id}/submit`, { method: "POST" })
}

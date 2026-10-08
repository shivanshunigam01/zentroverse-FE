export type GoalStatus = "not_started" | "in_progress" | "completed" | "cancelled"

export type ReviewStatus = "draft" | "submitted"

export type ReviewKind = "self" | "manager"

export type PerformanceRating = 1 | 2 | 3 | 4 | 5

export type PerformanceEmployee = {
  id: string
  name: string
  initials: string
  profileImage: string
  employeeCode: string
  department: string | null
}

export type Goal = {
  id: string
  organizationId: string
  employeeId: string
  employee: PerformanceEmployee | null
  title: string
  description: string
  progress: number
  deadline: string | null
  deadlineLabel: string | null
  status: GoalStatus
  overdue: boolean
  createdAt: string
  updatedAt: string
}

export type PerformanceReview = {
  id: string
  organizationId: string
  employeeId: string
  employee: PerformanceEmployee | null
  reviewerId: string
  reviewer: PerformanceEmployee | null
  kind: ReviewKind
  reviewPeriod: string
  rating: number | null
  strengths: string
  improvements: string
  feedback: string
  status: ReviewStatus
  submittedAt: string | null
  createdAt: string
  updatedAt: string
}

export type GoalListQuery = {
  search?: string
  employeeId?: string
  status?: GoalStatus
  page?: number
  limit?: number
}

export type GoalList = {
  items: Goal[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export type ReviewListQuery = {
  employeeId?: string
  kind?: ReviewKind
  status?: ReviewStatus
  reviewPeriod?: string
  page?: number
  limit?: number
}

export type ReviewList = {
  items: PerformanceReview[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export type CreateGoalInput = {
  employeeId?: string
  title: string
  description?: string
  progress?: number
  deadline?: string
  status?: GoalStatus
}

export type UpdateGoalInput = {
  title?: string
  description?: string
  progress?: number
  deadline?: string | null
  status?: GoalStatus
}

export type CreateReviewInput = {
  employeeId?: string
  kind?: ReviewKind
  reviewPeriod: string
  rating?: number
  strengths?: string
  improvements?: string
  feedback?: string
}

export type UpdateReviewInput = {
  reviewPeriod?: string
  rating?: number
  strengths?: string
  improvements?: string
  feedback?: string
}

export type RatingDistribution = {
  rating: number
  count: number
}

export type RatingHistoryPoint = {
  period: string
  manager: number | null
  self: number | null
}

export type PerformanceOverview = {
  employee: PerformanceEmployee
  myEmployeeId: string
  currentPeriod: string
  isSelf: boolean
  canPickEmployee: boolean
  canWriteGoals: boolean
  canWriteSelfReview: boolean
  canWriteManagerReview: boolean
  goals: {
    total: number
    notStarted: number
    inProgress: number
    completed: number
    cancelled: number
    avgProgress: number
    overdue: number
  }
  ratings: {
    average: number | null
    count: number
    latest: { rating: number | null; period: string; kind: string } | null
    distribution: RatingDistribution[]
    history: RatingHistoryPoint[]
  }
  recentReviews: PerformanceReview[]
  team: {
    reports: number
    avgProgress: number
    reviewsSubmitted: number
  } | null
}

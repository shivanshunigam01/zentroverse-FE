"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { ClipboardCheck, Percent, Plus, Target } from "lucide-react"

import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { LoadingSkeleton, LoadingState } from "@hr/components/shared/loading-state"
import { StatCard } from "@hr/components/shared/stat-card"
import { Button } from "@hr/components/ui/button"
import { formatPeriod, formatRating } from "@hr/constants/performance"
import { paths } from "@hr/constants/paths"
import { PERMISSIONS } from "@hr/constants/permissions"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { GoalCards } from "@hr/features/performance/goal-cards"
import { GoalDialog } from "@hr/features/performance/goal-dialog"
import { RatingChart } from "@hr/features/performance/rating-chart"
import { ReviewDialog } from "@hr/features/performance/review-dialog"
import { ReviewList } from "@hr/features/performance/review-list"
import { useAccess } from "@hr/hooks/use-access"
import { employeeKeys, listEmployees } from "@hr/services/employees"
import { getErrorMessage } from "@hr/services/http"
import {
  getPerformanceOverview,
  listGoals,
  listReviews,
  performanceKeys,
} from "@hr/services/performance"
import type { PerformanceReview, ReviewKind } from "@hr/types/performance"

export function PerformancePageView({ employeeId: lockedEmployeeId }: { employeeId?: string } = {}) {
  const queryClient = useQueryClient()
  const { canAny } = useAccess()
  const canPick = canAny([
    PERMISSIONS.PERFORMANCE_READ,
    PERMISSIONS.PERFORMANCE_READ_TEAM,
    PERMISSIONS.PERFORMANCE_MANAGE,
  ])
  const canOpenIncrements = canAny([
    PERMISSIONS.PAYROLL_READ,
    PERMISSIONS.PAYROLL_MANAGE,
    PERMISSIONS.PERFORMANCE_MANAGE,
  ])
  const embedded = Boolean(lockedEmployeeId)
  const [pickedId, setPickedId] = useState("")
  const [goalOpen, setGoalOpen] = useState(false)
  const [reviewKind, setReviewKind] = useState<ReviewKind | null>(null)
  const [editingReview, setEditingReview] = useState<PerformanceReview | null>(null)

  const employeeId = lockedEmployeeId || pickedId || undefined

  const overviewQuery = useQuery({
    queryKey: performanceKeys.overview(employeeId),
    queryFn: () => getPerformanceOverview(employeeId),
  })

  const selectedId = lockedEmployeeId || overviewQuery.data?.employee.id
  const myEmployeeId = overviewQuery.data?.myEmployeeId ?? ""

  const goalsQuery = useQuery({
    queryKey: performanceKeys.goals({ employeeId: selectedId, limit: 50, page: 1 }),
    queryFn: () => listGoals({ employeeId: selectedId, limit: 50, page: 1 }),
    enabled: Boolean(selectedId),
  })

  const reviewsQuery = useQuery({
    queryKey: performanceKeys.reviews({ employeeId: selectedId, limit: 20, page: 1 }),
    queryFn: () => listReviews({ employeeId: selectedId, limit: 20, page: 1 }),
    enabled: Boolean(selectedId),
  })

  const employeesQuery = useQuery({
    queryKey: employeeKeys.list({ page: 1, limit: 50, employmentStatus: "active" }),
    queryFn: () => listEmployees({ page: 1, limit: 50, employmentStatus: "active" }),
    enabled: canPick && !embedded,
  })

  const employeeOptions = useMemo(() => employeesQuery.data?.items ?? [], [employeesQuery.data])

  async function refresh() {
    await queryClient.invalidateQueries({ queryKey: performanceKeys.all })
  }

  const overview = overviewQuery.data

  if (overviewQuery.isLoading && !overview) {
    return embedded ? (
      <LoadingState label="Loading performance" />
    ) : (
      <PageContainer>
        <PageHeader title="Performance" description="Goals, reviews, and ratings." />
        <LoadingSkeleton rows={6} />
      </PageContainer>
    )
  }

  if (overviewQuery.isError || !overview) {
    const error = (
      <QueryErrorState
        title="Could not load performance"
        message={getErrorMessage(overviewQuery.error, "Unable to load performance")}
        onRetry={() => void overviewQuery.refetch()}
      />
    )
    return embedded ? error : (
      <PageContainer>
        <PageHeader title="Performance" description="Goals, reviews, and ratings." />
        {error}
      </PageContainer>
    )
  }

  const body = (
    <div className="space-y-6">
      {canPick && !embedded ? (
        <NativeSelect
          className="max-w-xs"
          value={overview.employee.id}
          onChange={(event) => setPickedId(event.target.value)}
          aria-label="Select employee"
        >
          {employeeOptions.every((employee) => employee.id !== overview.employee.id) ? (
            <option value={overview.employee.id}>
              {overview.employee.name}
              {overview.employee.id === overview.myEmployeeId ? " (you)" : ""}
            </option>
          ) : null}
          {employeeOptions.map((employee) => (
            <option key={employee.id} value={employee.id}>
              {employee.fullName}
              {employee.id === overview.myEmployeeId ? " (you)" : ""}
            </option>
          ))}
        </NativeSelect>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Average rating"
          value={formatRating(overview.ratings.average)}
          hint={
            overview.ratings.latest
              ? `${formatPeriod(overview.ratings.latest.period)} · ${overview.ratings.count} submitted`
              : "No submitted ratings"
          }
        />
        <StatCard
          label="Goal progress"
          value={`${overview.goals.avgProgress}%`}
          hint={`${overview.goals.completed} completed · ${overview.goals.inProgress} in progress`}
          icon={Target}
        />
        <StatCard
          label="Active goals"
          value={String(overview.goals.total - overview.goals.cancelled)}
          hint={
            overview.goals.overdue > 0
              ? `${overview.goals.overdue} overdue`
              : `${overview.goals.notStarted} not started`
          }
        />
        <StatCard
          label={overview.team ? "Team reviews" : "Reviews"}
          value={
            overview.team
              ? String(overview.team.reviewsSubmitted)
              : String(overview.ratings.count)
          }
          hint={
            overview.team
              ? `${overview.team.reports} reports · ${overview.team.avgProgress}% avg progress`
              : `${formatPeriod(overview.currentPeriod)} cycle`
          }
          icon={ClipboardCheck}
        />
      </div>

      <RatingChart
        average={overview.ratings.average}
        count={overview.ratings.count}
        distribution={overview.ratings.distribution}
        history={overview.ratings.history}
      />

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-base font-medium">Goals</h2>
            <p className="text-sm text-muted-foreground">Track outcomes and update progress as work moves.</p>
          </div>
          {overview.canWriteGoals ? (
            <Button size="sm" onClick={() => setGoalOpen(true)}>
              <Plus />
              New goal
            </Button>
          ) : null}
        </div>
        {goalsQuery.isLoading ? <LoadingState label="Loading goals" /> : null}
        {goalsQuery.isError ? (
          <QueryErrorState
            title="Could not load goals"
            message={getErrorMessage(goalsQuery.error, "Unable to load goals")}
            onRetry={() => void goalsQuery.refetch()}
          />
        ) : null}
        {goalsQuery.data ? (
          <GoalCards
            employeeId={overview.employee.id}
            items={goalsQuery.data.items}
            canWrite={overview.canWriteGoals}
            onChanged={refresh}
          />
        ) : null}
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-base font-medium">Reviews</h2>
            <p className="text-sm text-muted-foreground">
              Self-reviews and manager feedback for {formatPeriod(overview.currentPeriod)}.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {overview.canWriteSelfReview ? (
              <Button variant="outline" size="sm" onClick={() => setReviewKind("self")}>
                Self-review
              </Button>
            ) : null}
            {overview.canWriteManagerReview ? (
              <Button size="sm" onClick={() => setReviewKind("manager")}>
                Manager review
              </Button>
            ) : null}
          </div>
        </div>
        {reviewsQuery.isLoading ? <LoadingState label="Loading reviews" /> : null}
        {reviewsQuery.data ? (
          <ReviewList
            items={reviewsQuery.data.items}
            myEmployeeId={myEmployeeId}
            onEdit={(review) => {
              setEditingReview(review)
              setReviewKind(review.kind)
            }}
            onChanged={refresh}
          />
        ) : null}
      </section>

      <GoalDialog
        open={goalOpen}
        onOpenChange={setGoalOpen}
        employeeId={overview.employee.id}
        onSaved={refresh}
      />
      <ReviewDialog
        open={Boolean(reviewKind)}
        onOpenChange={(open) => {
          if (!open) {
            setReviewKind(null)
            setEditingReview(null)
          }
        }}
        employeeId={overview.employee.id}
        kind={reviewKind ?? "self"}
        review={editingReview}
        currentPeriod={overview.currentPeriod}
        onSaved={refresh}
      />
    </div>
  )

  if (embedded) {
    return body
  }

  return (
    <PageContainer>
      <PageHeader
        title="Performance"
        description={
          overview.isSelf
            ? "Your goals, ratings, and reviews."
            : `Goals and reviews for ${overview.employee.name}.`
        }
        actions={
          canOpenIncrements ? (
            <Button size="sm" variant="outline" nativeButton={false} render={<Link href={paths.performanceIncrements} />}>
              <Percent className="size-4" />
              Salary increments
            </Button>
          ) : null
        }
      />
      {body}
    </PageContainer>
  )
}

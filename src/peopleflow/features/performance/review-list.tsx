"use client"

import { ClipboardCheck } from "lucide-react"
import { toast } from "sonner"

import { EmptyState } from "@hr/components/shared/empty-state"
import { StatusBadge } from "@hr/components/shared/status-badge"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent } from "@hr/components/ui/card"
import {
  PERFORMANCE_RATING_LABELS,
  REVIEW_KIND_LABELS,
  REVIEW_STATUS_LABELS,
  formatPeriod,
  formatRating,
  reviewStatusTone,
  type PerformanceRating,
} from "@hr/constants/performance"
import { getErrorMessage } from "@hr/services/http"
import { submitReview } from "@hr/services/performance"
import type { PerformanceReview } from "@hr/types/performance"

export function ReviewList({
  items,
  myEmployeeId,
  onEdit,
  onChanged,
}: {
  items: PerformanceReview[]
  myEmployeeId: string
  onEdit: (review: PerformanceReview) => void
  onChanged: () => Promise<void> | void
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={ClipboardCheck}
        title="No reviews yet"
        description="Self-reviews and manager reviews for this person will show here."
      />
    )
  }

  async function onSubmit(review: PerformanceReview) {
    try {
      await submitReview(review.id)
      toast.success("Review submitted")
      await onChanged()
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to submit this review"))
    }
  }

  return (
    <div className="space-y-3">
      {items.map((review) => {
        const canEdit = review.status === "draft" && review.reviewerId === myEmployeeId
        const ratingLabel =
          typeof review.rating === "number"
            ? PERFORMANCE_RATING_LABELS[review.rating as PerformanceRating]
            : null

        return (
          <Card key={review.id}>
            <CardContent className="space-y-3 pt-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium">
                    {REVIEW_KIND_LABELS[review.kind]} · {formatPeriod(review.reviewPeriod)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {review.reviewer?.name ?? "Reviewer"}
                    {typeof review.rating === "number"
                      ? ` · ${formatRating(review.rating)} ${ratingLabel ?? ""}`
                      : " · No rating yet"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge
                    label={REVIEW_STATUS_LABELS[review.status]}
                    tone={reviewStatusTone(review.status)}
                  />
                  {canEdit ? (
                    <>
                      <Button variant="outline" size="sm" onClick={() => onEdit(review)}>
                        Edit
                      </Button>
                      {typeof review.rating === "number" ? (
                        <Button size="sm" onClick={() => void onSubmit(review)}>
                          Submit
                        </Button>
                      ) : null}
                    </>
                  ) : null}
                </div>
              </div>
              {review.strengths || review.improvements || review.feedback ? (
                <div className="grid gap-3 text-sm sm:grid-cols-3">
                  <Note label="Strengths" value={review.strengths} />
                  <Note label="Improvements" value={review.improvements} />
                  <Note label="Feedback" value={review.feedback} />
                </div>
              ) : null}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

function Note({ label, value }: { label: string; value: string }) {
  if (!value) return null
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm">{value}</p>
    </div>
  )
}

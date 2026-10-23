"use client"

import { useEffect, useState } from "react"
import { AlertCircle } from "lucide-react"
import { toast } from "sonner"

import { Alert, AlertDescription } from "@hr/components/ui/alert"
import { Button } from "@hr/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@hr/components/ui/dialog"
import { Field, FieldError, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Textarea } from "@hr/components/ui/textarea"
import {
  PERFORMANCE_RATING_LABELS,
  PERFORMANCE_RATINGS,
  currentReviewPeriod,
  formatPeriod,
  periodOptions,
  type PerformanceRating,
} from "@hr/constants/performance"
import { NativeSelect } from "@hr/features/organization/native-select"
import { reviewFormSchema, type ReviewFormValues } from "@hr/features/performance/schemas"
import { useAppForm } from "@hr/lib/form"
import { cn } from "@hr/lib/utils"
import { getErrorMessage } from "@hr/services/http"
import { createReview, submitReview, updateReview } from "@hr/services/performance"
import type { PerformanceReview, ReviewKind } from "@hr/types/performance"

const emptyValues = (period: string): ReviewFormValues => ({
  reviewPeriod: period,
  rating: 3,
  strengths: "",
  improvements: "",
  feedback: "",
})

export function ReviewDialog({
  open,
  onOpenChange,
  employeeId,
  kind,
  review,
  currentPeriod,
  onSaved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  employeeId: string
  kind: ReviewKind
  review?: PerformanceReview | null
  currentPeriod?: string
  onSaved: () => Promise<void> | void
}) {
  const [formError, setFormError] = useState<string | null>(null)
  const period = currentPeriod ?? currentReviewPeriod()
  const form = useAppForm(reviewFormSchema, { defaultValues: emptyValues(period) })
  const rating = Number(form.watch("rating")) as PerformanceRating

  useEffect(() => {
    if (!open) return
    setFormError(null)
    form.reset(
      review
        ? {
            reviewPeriod: review.reviewPeriod,
            rating: review.rating ?? 3,
            strengths: review.strengths,
            improvements: review.improvements,
            feedback: review.feedback,
          }
        : emptyValues(period)
    )
  }, [form, open, period, review])

  const submitting = form.formState.isSubmitting
  const title = kind === "self" ? "Self-review" : "Manager review"

  async function persist(values: ReviewFormValues, submit: boolean) {
    setFormError(null)
    try {
      const payload = {
        reviewPeriod: values.reviewPeriod,
        rating: values.rating,
        strengths: values.strengths || undefined,
        improvements: values.improvements || undefined,
        feedback: values.feedback || undefined,
      }
      let saved = review
      if (review) {
        saved = await updateReview(review.id, payload)
      } else {
        saved = await createReview({ ...payload, employeeId, kind })
      }
      if (submit && saved) {
        await submitReview(saved.id)
        toast.success("Review submitted")
      } else {
        toast.success("Draft saved")
      }
      await onSaved()
      onOpenChange(false)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to save this review"))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{review ? `Edit ${title.toLowerCase()}` : title}</DialogTitle>
          <DialogDescription>
            Rate the period, then note strengths, improvements, and overall feedback.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-5" onSubmit={form.handleSubmit((values) => persist(values, false))} noValidate>
          {formError ? (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}
          <FieldGroup>
            <Field data-invalid={!!form.formState.errors.reviewPeriod || undefined}>
              <FieldLabel htmlFor="review-period" required>
                Period
              </FieldLabel>
              <NativeSelect id="review-period" className="w-full min-w-0" {...form.register("reviewPeriod")}>
                {periodOptions().map((item) => (
                  <option key={item} value={item}>
                    {formatPeriod(item)}
                  </option>
                ))}
              </NativeSelect>
              <FieldError>{form.formState.errors.reviewPeriod?.message}</FieldError>
            </Field>
            <Field data-invalid={!!form.formState.errors.rating || undefined}>
              <FieldLabel required>Rating</FieldLabel>
              <input type="hidden" {...form.register("rating", { valueAsNumber: true })} />
              <div className="flex gap-1.5">
                {PERFORMANCE_RATINGS.map((value) => (
                  <Button
                    key={value}
                    type="button"
                    variant={rating === value ? "default" : "outline"}
                    size="sm"
                    className={cn("min-w-9 font-number", rating === value ? "" : "text-muted-foreground")}
                    onClick={() => form.setValue("rating", value, { shouldValidate: true })}
                  >
                    {value}
                  </Button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">{PERFORMANCE_RATING_LABELS[rating] ?? "Choose 1–5"}</p>
              <FieldError>{form.formState.errors.rating?.message}</FieldError>
            </Field>
            <Field data-invalid={!!form.formState.errors.strengths || undefined}>
              <FieldLabel htmlFor="review-strengths">Strengths</FieldLabel>
              <Textarea id="review-strengths" rows={3} placeholder="What went well this period" {...form.register("strengths")} />
              <FieldError>{form.formState.errors.strengths?.message}</FieldError>
            </Field>
            <Field data-invalid={!!form.formState.errors.improvements || undefined}>
              <FieldLabel htmlFor="review-improvements">Improvements</FieldLabel>
              <Textarea id="review-improvements" rows={3} placeholder="What should improve next" {...form.register("improvements")} />
              <FieldError>{form.formState.errors.improvements?.message}</FieldError>
            </Field>
            <Field data-invalid={!!form.formState.errors.feedback || undefined}>
              <FieldLabel htmlFor="review-feedback">Feedback</FieldLabel>
              <Textarea id="review-feedback" rows={3} placeholder="Overall feedback for this period" {...form.register("feedback")} />
              <FieldError>{form.formState.errors.feedback?.message}</FieldError>
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="outline" disabled={submitting}>
              {submitting ? "Saving…" : "Save draft"}
            </Button>
            <Button
              type="button"
              disabled={submitting}
              onClick={form.handleSubmit((values) => persist(values, true))}
            >
              Submit
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

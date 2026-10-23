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
import { Input } from "@hr/components/ui/input"
import { Textarea } from "@hr/components/ui/textarea"
import { GOAL_STATUS_LABELS, GOAL_STATUSES } from "@hr/constants/performance"
import { NativeSelect } from "@hr/features/organization/native-select"
import { goalFormSchema, type GoalFormValues } from "@hr/features/performance/schemas"
import { useAppForm } from "@hr/lib/form"
import { getErrorMessage } from "@hr/services/http"
import { createGoal, updateGoal } from "@hr/services/performance"
import type { Goal } from "@hr/types/performance"

const emptyValues: GoalFormValues = {
  title: "",
  description: "",
  deadline: "",
  progress: 0,
  status: "not_started",
}

export function GoalDialog({
  open,
  onOpenChange,
  employeeId,
  goal,
  onSaved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  employeeId: string
  goal?: Goal | null
  onSaved: () => Promise<void> | void
}) {
  const [formError, setFormError] = useState<string | null>(null)
  const form = useAppForm(goalFormSchema, { defaultValues: emptyValues })

  useEffect(() => {
    if (!open) return
    setFormError(null)
    form.reset(
      goal
        ? {
            title: goal.title,
            description: goal.description,
            deadline: goal.deadline ?? "",
            progress: goal.progress,
            status: goal.status,
          }
        : emptyValues
    )
  }, [form, goal, open])

  const submitting = form.formState.isSubmitting

  async function onSubmit(values: GoalFormValues) {
    setFormError(null)
    try {
      const payload = {
        title: values.title,
        description: values.description || undefined,
        deadline: values.deadline || undefined,
        progress: values.progress,
        status: values.status,
      }
      if (goal) {
        await updateGoal(goal.id, payload)
        toast.success("Goal updated")
      } else {
        await createGoal({ ...payload, employeeId })
        toast.success("Goal created")
      }
      await onSaved()
      onOpenChange(false)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to save this goal"))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{goal ? "Edit goal" : "New goal"}</DialogTitle>
          <DialogDescription>
            Set a clear outcome and a deadline. Progress can be updated later.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          {formError ? (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}
          <FieldGroup>
            <Field data-invalid={!!form.formState.errors.title || undefined}>
              <FieldLabel htmlFor="goal-title" required>
                Title
              </FieldLabel>
              <Input id="goal-title" placeholder="Improve onboarding completion rate" {...form.register("title")} />
              <FieldError>{form.formState.errors.title?.message}</FieldError>
            </Field>
            <Field data-invalid={!!form.formState.errors.description || undefined}>
              <FieldLabel htmlFor="goal-description">Description</FieldLabel>
              <Textarea
                id="goal-description"
                rows={3}
                placeholder="What does done look like?"
                {...form.register("description")}
              />
              <FieldError>{form.formState.errors.description?.message}</FieldError>
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!form.formState.errors.deadline || undefined}>
                <FieldLabel htmlFor="goal-deadline">Deadline</FieldLabel>
                <Input id="goal-deadline" type="date" {...form.register("deadline")} />
                <FieldError>{form.formState.errors.deadline?.message}</FieldError>
              </Field>
              <Field data-invalid={!!form.formState.errors.progress || undefined}>
                <FieldLabel htmlFor="goal-progress">Progress (%)</FieldLabel>
                <Input
                  id="goal-progress"
                  type="number"
                  min={0}
                  max={100}
                  {...form.register("progress")}
                />
                <FieldError>{form.formState.errors.progress?.message}</FieldError>
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="goal-status">Status</FieldLabel>
              <NativeSelect id="goal-status" className="w-full min-w-0" {...form.register("status")}>
                {GOAL_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {GOAL_STATUS_LABELS[status]}
                  </option>
                ))}
              </NativeSelect>
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : goal ? "Save changes" : "Create goal"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

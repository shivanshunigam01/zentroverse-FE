"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { AlertCircle } from "lucide-react"
import { toast } from "sonner"

import { Alert, AlertDescription } from "@hr/components/ui/alert"
import { Button } from "@hr/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import { Textarea } from "@hr/components/ui/textarea"
import { NativeSelect } from "@hr/features/organization/native-select"
import { paths } from "@hr/constants/paths"
import { applyLeaveSchema, type ApplyLeaveValues } from "@hr/features/leave/schemas"
import { useAppForm } from "@hr/lib/form"
import { attendanceKeys } from "@hr/services/attendance"
import { dashboardKeys } from "@hr/services/dashboard"
import { getErrorMessage } from "@hr/services/http"
import {
  applyLeave,
  getLeaveBalances,
  leaveKeys,
  listLeaveTypes,
  previewLeave,
} from "@hr/services/leave"

export function LeaveApplyForm({
  onSuccess,
  submitLabel = "Submit request",
}: {
  onSuccess?: () => void
  submitLabel?: string
}) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [formError, setFormError] = useState<string | null>(null)

  const typesQuery = useQuery({
    queryKey: leaveKeys.types,
    queryFn: listLeaveTypes,
  })

  const balancesQuery = useQuery({
    queryKey: leaveKeys.balances(),
    queryFn: () => getLeaveBalances(),
  })

  const form = useAppForm(applyLeaveSchema, {
    defaultValues: {
      leaveTypeId: "",
      startDate: "",
      endDate: "",
      reason: "",
      attachment: "",
    },
  })

  const startDate = form.watch("startDate")
  const endDate = form.watch("endDate")
  const leaveTypeId = form.watch("leaveTypeId")

  const previewQuery = useQuery({
    queryKey: leaveKeys.preview(startDate, endDate),
    queryFn: () => previewLeave({ startDate, endDate }),
    enabled: Boolean(startDate && endDate && startDate <= endDate),
    retry: false,
  })

  const selectedBalance = balancesQuery.data?.items.find(
    (item) => item.leaveType.id === leaveTypeId
  )

  const submitting = form.formState.isSubmitting

  async function onSubmit(values: ApplyLeaveValues) {
    setFormError(null)
    try {
      await applyLeave({
        leaveTypeId: values.leaveTypeId,
        startDate: values.startDate,
        endDate: values.endDate,
        reason: values.reason,
        attachment: values.attachment || undefined,
      })
      toast.success("Leave request submitted")
      await queryClient.invalidateQueries({ queryKey: leaveKeys.all })
      await queryClient.invalidateQueries({ queryKey: dashboardKeys.summary })
      await queryClient.invalidateQueries({ queryKey: attendanceKeys.all })
      form.reset()
      if (onSuccess) {
        onSuccess()
      } else {
        router.push(paths.leave)
      }
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to submit this leave request"))
    }
  }

  const types = typesQuery.data ?? []

  return (
    <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)} noValidate>
      {formError ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      ) : null}

      <FieldGroup>
        <Field data-invalid={!!form.formState.errors.leaveTypeId || undefined}>
          <FieldLabel htmlFor="leave-type" required>
            Leave type
          </FieldLabel>
          <NativeSelect
            id="leave-type"
            className="w-full min-w-0"
            disabled={typesQuery.isLoading}
            {...form.register("leaveTypeId")}
          >
            <option value="">Select a type</option>
            {types.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
                {type.isPaid ? "" : " (unpaid)"}
              </option>
            ))}
          </NativeSelect>
          <FieldError errors={[form.formState.errors.leaveTypeId]} />
          {selectedBalance ? (
            <p className="text-xs text-muted-foreground">
              {selectedBalance.available} of {selectedBalance.total} days available
              {selectedBalance.pending > 0 ? ` · ${selectedBalance.pending} pending` : ""}
            </p>
          ) : null}
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={!!form.formState.errors.startDate || undefined}>
            <FieldLabel htmlFor="leave-start" required>
              Start date
            </FieldLabel>
            <Input id="leave-start" type="date" {...form.register("startDate")} />
            <FieldError errors={[form.formState.errors.startDate]} />
          </Field>
          <Field data-invalid={!!form.formState.errors.endDate || undefined}>
            <FieldLabel htmlFor="leave-end" required>
              End date
            </FieldLabel>
            <Input id="leave-end" type="date" {...form.register("endDate")} />
            <FieldError errors={[form.formState.errors.endDate]} />
          </Field>
        </div>

        {previewQuery.data ? (
          <p className="text-sm text-muted-foreground">
            {previewQuery.data.totalDays} working day
            {previewQuery.data.totalDays === 1 ? "" : "s"} · {previewQuery.data.range}
          </p>
        ) : null}
        {previewQuery.isError ? (
          <p className="text-sm text-destructive">
            {getErrorMessage(previewQuery.error, "This date range has no working days")}
          </p>
        ) : null}

        <Field data-invalid={!!form.formState.errors.reason || undefined}>
          <FieldLabel htmlFor="leave-reason" required>
            Reason
          </FieldLabel>
          <Textarea id="leave-reason" rows={3} placeholder="Family function in Pune" {...form.register("reason")} />
          <FieldError errors={[form.formState.errors.reason]} />
        </Field>

        <Field data-invalid={!!form.formState.errors.attachment || undefined}>
          <FieldLabel htmlFor="leave-attachment">Attachment URL</FieldLabel>
          <Input
            id="leave-attachment"
            placeholder="https://drive.google.com/..."
            {...form.register("attachment")}
          />
          <FieldError errors={[form.formState.errors.attachment]} />
        </Field>
      </FieldGroup>

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={submitting || types.length === 0}>
          {submitting ? "Submitting" : submitLabel}
        </Button>
      </div>
    </form>
  )
}

"use client"

import { useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { AlertCircle } from "lucide-react"
import { toast } from "sonner"

import { StatusBadge } from "@hr/components/shared/status-badge"
import { Alert, AlertDescription } from "@hr/components/ui/alert"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import { Switch } from "@hr/components/ui/switch"
import { leaveTypeFormSchema, type LeaveTypeFormValues } from "@hr/features/leave/schemas"
import { useAppForm } from "@hr/lib/form"
import { createLeaveType, leaveKeys, updateLeaveType } from "@hr/services/leave"
import { getErrorMessage } from "@hr/services/http"
import type { LeaveType } from "@hr/types/leave"

export function LeaveTypesPanel({ types }: { types: LeaveType[] }) {
  const queryClient = useQueryClient()
  const [formError, setFormError] = useState<string | null>(null)
  const form = useAppForm(leaveTypeFormSchema, {
    defaultValues: {
      name: "",
      code: "",
      maxDays: 12,
      isPaid: true,
    },
  })

  const submitting = form.formState.isSubmitting

  async function onSubmit(values: LeaveTypeFormValues) {
    setFormError(null)
    try {
      await createLeaveType(values)
      toast.success("Leave type created")
      form.reset({ name: "", code: "", maxDays: 12, isPaid: true })
      await queryClient.invalidateQueries({ queryKey: leaveKeys.all })
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to create this leave type"))
    }
  }

  async function toggleActive(type: LeaveType) {
    try {
      await updateLeaveType(type.id, { isActive: !type.isActive })
      toast.success(type.isActive ? "Leave type deactivated" : "Leave type activated")
      await queryClient.invalidateQueries({ queryKey: leaveKeys.all })
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to update this leave type"))
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
      <Card>
        <CardHeader>
          <CardTitle>Leave types</CardTitle>
          <CardDescription>Annual entitlements used when balances are created.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {types.length === 0 ? (
            <p className="text-sm text-muted-foreground">No leave types yet.</p>
          ) : (
            types.map((type) => (
              <div
                key={type.id}
                className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{type.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {type.code} · {type.maxDays} days
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge
                    label={type.isPaid ? "Paid" : "Unpaid"}
                    tone={type.isPaid ? "brand" : "muted"}
                  />
                  <Button variant="ghost" size="sm" onClick={() => void toggleActive(type)}>
                    {type.isActive ? "Deactivate" : "Activate"}
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Add type</CardTitle>
          <CardDescription>New types get balances on the next leave visit.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)} noValidate>
            {formError ? (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}
            <FieldGroup>
              <Field data-invalid={!!form.formState.errors.name || undefined}>
                <FieldLabel htmlFor="type-name" required>
                  Name
                </FieldLabel>
                <Input id="type-name" placeholder="Annual leave" {...form.register("name")} />
                <FieldError errors={[form.formState.errors.name]} />
              </Field>
              <Field data-invalid={!!form.formState.errors.code || undefined}>
                <FieldLabel htmlFor="type-code" required>
                  Code
                </FieldLabel>
                <Input id="type-code" placeholder="ANNUAL" {...form.register("code")} />
                <FieldError errors={[form.formState.errors.code]} />
              </Field>
              <Field data-invalid={!!form.formState.errors.maxDays || undefined}>
                <FieldLabel htmlFor="type-days" required>
                  Max days
                </FieldLabel>
                <Input id="type-days" type="number" min={0} max={365} {...form.register("maxDays")} />
                <FieldError errors={[form.formState.errors.maxDays]} />
              </Field>
              <div className="flex items-center justify-between gap-3">
                <FieldLabel htmlFor="type-paid">Paid leave</FieldLabel>
                <Switch
                  id="type-paid"
                  checked={form.watch("isPaid")}
                  onCheckedChange={(checked) => form.setValue("isPaid", Boolean(checked))}
                />
              </div>
            </FieldGroup>
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Saving" : "Create type"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

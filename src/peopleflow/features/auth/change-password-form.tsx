"use client"

import { useState } from "react"
import { AlertCircle } from "lucide-react"
import { toast } from "sonner"

import { Alert, AlertDescription } from "@hr/components/ui/alert"
import { Button } from "@hr/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import { Spinner } from "@hr/components/ui/spinner"
import { changePasswordSchema, type ChangePasswordValues } from "@hr/features/auth/schemas"
import { useAppForm } from "@hr/lib/form"
import { changePasswordRequest } from "@hr/services/auth"
import { getErrorMessage } from "@hr/services/http"
import { useAuthStore } from "@hr/store/auth-store"

export function ChangePasswordForm() {
  const setSession = useAuthStore((state) => state.setSession)
  const [formError, setFormError] = useState<string | null>(null)

  const form = useAppForm(changePasswordSchema, {
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  })

  const submitting = form.formState.isSubmitting

  async function onSubmit(values: ChangePasswordValues) {
    setFormError(null)

    try {
      const session = await changePasswordRequest({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      })
      setSession(session)
      form.reset()
      toast.success("Password updated")
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to update your password"))
    }
  }

  return (
    <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)} noValidate>
      {formError ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      ) : null}
      <FieldGroup>
        <Field data-invalid={!!form.formState.errors.currentPassword || undefined}>
          <FieldLabel htmlFor="currentPassword" required>
            Current password
          </FieldLabel>
          <Input
            id="currentPassword"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your current password"
            required
            aria-invalid={!!form.formState.errors.currentPassword}
            {...form.register("currentPassword")}
          />
          <FieldError errors={[form.formState.errors.currentPassword]} />
        </Field>
        <Field data-invalid={!!form.formState.errors.newPassword || undefined}>
          <FieldLabel htmlFor="newPassword" required>
            New password
          </FieldLabel>
          <Input
            id="newPassword"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            required
            aria-invalid={!!form.formState.errors.newPassword}
            {...form.register("newPassword")}
          />
          <FieldDescription>
            At least 8 characters, including a letter and a number.
          </FieldDescription>
          <FieldError errors={[form.formState.errors.newPassword]} />
        </Field>
        <Field data-invalid={!!form.formState.errors.confirmPassword || undefined}>
          <FieldLabel htmlFor="confirmPassword" required>
            Confirm new password
          </FieldLabel>
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter your new password"
            required
            aria-invalid={!!form.formState.errors.confirmPassword}
            {...form.register("confirmPassword")}
          />
          <FieldError errors={[form.formState.errors.confirmPassword]} />
        </Field>
      </FieldGroup>
      <Button type="submit" disabled={submitting}>
        {submitting ? <Spinner data-icon="inline-start" /> : null}
        {submitting ? "Updating" : "Update password"}
      </Button>
    </form>
  )
}

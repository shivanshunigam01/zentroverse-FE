"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertCircle } from "lucide-react"

import { Alert, AlertDescription } from "@hr/components/ui/alert"
import { Button } from "@hr/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@hr/components/ui/card"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import { Spinner } from "@hr/components/ui/spinner"
import { paths } from "@hr/constants/paths"
import { resetPasswordSchema, type ResetPasswordValues } from "@hr/features/auth/schemas"
import { useAppForm } from "@hr/lib/form"
import { resetPasswordRequest } from "@hr/services/auth"
import { getErrorMessage } from "@hr/services/http"
import { useAuthStore } from "@hr/store/auth-store"

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter()
  const setSession = useAuthStore((state) => state.setSession)
  const [formError, setFormError] = useState<string | null>(null)

  const form = useAppForm(resetPasswordSchema, {
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  })

  const submitting = form.formState.isSubmitting
  const tokenMissing = token.length < 16

  async function onSubmit(values: ResetPasswordValues) {
    setFormError(null)

    try {
      const session = await resetPasswordRequest({
        token,
        password: values.password,
      })
      setSession(session)
      router.replace(paths.dashboard)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to reset your password"))
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Reset password</CardTitle>
        <CardDescription>Choose a new password for your account.</CardDescription>
      </CardHeader>
      <CardContent>
        {tokenMissing ? (
          <div className="space-y-5">
            <Alert variant="destructive">
              <AlertCircle />
              <AlertDescription>
                This reset link is missing or incomplete. Request a new one from the
                forgot password page.
              </AlertDescription>
            </Alert>
            <Button
              nativeButton={false}
              render={<Link href={paths.forgotPassword} />}
              className="w-full"
            >
              Request a new link
            </Button>
          </div>
        ) : (
          <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)} noValidate>
            {formError ? (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}
            <FieldGroup>
              <Field data-invalid={!!form.formState.errors.password || undefined}>
                <FieldLabel htmlFor="password" required>
                  New password
                </FieldLabel>
                <Input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  required
                  aria-invalid={!!form.formState.errors.password}
                  {...form.register("password")}
                />
                <FieldDescription>
                  At least 8 characters, including a letter and a number.
                </FieldDescription>
                <FieldError errors={[form.formState.errors.password]} />
              </Field>
              <Field data-invalid={!!form.formState.errors.confirmPassword || undefined}>
                <FieldLabel htmlFor="confirmPassword" required>
                  Confirm password
                </FieldLabel>
                <Input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  required
                  aria-invalid={!!form.formState.errors.confirmPassword}
                  {...form.register("confirmPassword")}
                />
                <FieldError errors={[form.formState.errors.confirmPassword]} />
              </Field>
            </FieldGroup>
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? <Spinner data-icon="inline-start" /> : null}
              {submitting ? "Updating password" : "Update password"}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              <Link href={paths.login} className="font-medium text-foreground hover:underline">
                Back to sign in
              </Link>
            </p>
          </form>
        )}
      </CardContent>
    </Card>
  )
}

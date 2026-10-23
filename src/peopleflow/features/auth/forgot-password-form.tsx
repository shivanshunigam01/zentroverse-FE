"use client"

import { useState } from "react"
import Link from "next/link"
import { AlertCircle, CircleCheck } from "lucide-react"

import { Alert, AlertDescription } from "@hr/components/ui/alert"
import { Button } from "@hr/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@hr/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import { Spinner } from "@hr/components/ui/spinner"
import { paths } from "@hr/constants/paths"
import { forgotPasswordSchema, type ForgotPasswordValues } from "@hr/features/auth/schemas"
import { useAppForm } from "@hr/lib/form"
import { forgotPasswordRequest } from "@hr/services/auth"
import { getErrorMessage } from "@hr/services/http"

export function ForgotPasswordForm() {
  const [formError, setFormError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const form = useAppForm(forgotPasswordSchema, {
    defaultValues: {
      email: "",
    },
  })

  const submitting = form.formState.isSubmitting

  async function onSubmit(values: ForgotPasswordValues) {
    setFormError(null)

    try {
      await forgotPasswordRequest(values.email)
      setSubmitted(true)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to send reset instructions"))
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Forgot password</CardTitle>
        <CardDescription>
          Enter your email and we will send reset instructions if an account exists.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {submitted ? (
          <div className="space-y-5">
            <Alert variant="success">
              <CircleCheck />
              <AlertDescription>
                If that email is registered, we sent reset instructions. In local
                development the link is printed in the API console.
              </AlertDescription>
            </Alert>
            <Button nativeButton={false} render={<Link href={paths.login} />} className="w-full">
              Back to sign in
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
              <Field data-invalid={!!form.formState.errors.email || undefined}>
                <FieldLabel htmlFor="email" required>
                  Email
                </FieldLabel>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  required
                  aria-invalid={!!form.formState.errors.email}
                  {...form.register("email")}
                />
                <FieldError errors={[form.formState.errors.email]} />
              </Field>
            </FieldGroup>
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? <Spinner data-icon="inline-start" /> : null}
              {submitting ? "Sending" : "Send reset link"}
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

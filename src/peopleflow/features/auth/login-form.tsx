"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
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
import { Field, FieldError, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import { Spinner } from "@hr/components/ui/spinner"
import { paths } from "@hr/constants/paths"
import { allowPublicRegister } from "@hr/constants/app"
import { loginSchema, type LoginValues } from "@hr/features/auth/schemas"
import { useAppForm } from "@hr/lib/form"
import { safeRedirectPath } from "@hr/lib/safe-redirect"
import { loginRequest } from "@hr/services/auth"
import { getErrorMessage } from "@hr/services/http"
import { useAuthStore } from "@hr/store/auth-store"

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const setSession = useAuthStore((state) => state.setSession)
  const [formError, setFormError] = useState<string | null>(null)

  const form = useAppForm(loginSchema, {
    defaultValues: {
      email: "",
      password: "",
    },
  })

  const submitting = form.formState.isSubmitting

  async function onSubmit(values: LoginValues) {
    setFormError(null)

    try {
      const session = await loginRequest(values)
      setSession(session)
      router.replace(safeRedirectPath(searchParams.get("next"), paths.dashboard))
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to sign in"))
    }
  }

  function onInvalid() {
    setFormError("Check the highlighted fields and try again.")
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sign in</CardTitle>
        <CardDescription>Use your work email to continue.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit, onInvalid)} noValidate>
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
            <Field data-invalid={!!form.formState.errors.password || undefined}>
              <div className="flex items-center justify-between gap-3">
                <FieldLabel htmlFor="password" required>
                  Password
                </FieldLabel>
                <Link
                  href={paths.forgotPassword}
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                required
                aria-invalid={!!form.formState.errors.password}
                {...form.register("password")}
              />
              <FieldError errors={[form.formState.errors.password]} />
            </Field>
          </FieldGroup>
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? <Spinner data-icon="inline-start" /> : null}
            {submitting ? "Signing in" : "Sign in"}
          </Button>
          {allowPublicRegister ? (
            <p className="text-center text-sm text-muted-foreground">
              New organization?{" "}
              <Link href={paths.register} className="font-medium text-foreground hover:underline">
                Create an account
              </Link>
            </p>
          ) : null}
        </form>
      </CardContent>
    </Card>
  )
}

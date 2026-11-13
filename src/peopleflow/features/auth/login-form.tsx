"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { AlertCircle, Sparkles } from "lucide-react"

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
      const session = await loginRequest({ email: values.email, password: values.password })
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
    <Card className="auth-card border-white/80 bg-card/95 backdrop-blur-sm">
      <CardHeader className="gap-2.5 pb-1">
        {/* <span className="mb-1 inline-flex w-fit items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold tracking-wide text-accent-foreground">
          <Sparkles className="size-3" /> YOUR PEOPLEFLOW SPACE
        </span> */}
        <CardTitle className="font-heading text-2xl font-semibold tracking-tight">Welcome back</CardTitle>
        <CardDescription>Sign in with your work email to pick up where your team left off.</CardDescription>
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
          <Button type="submit" className="h-11 w-full shadow-sm transition-transform hover:-translate-y-0.5" disabled={submitting}>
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

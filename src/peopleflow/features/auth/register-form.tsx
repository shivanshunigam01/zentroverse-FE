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
import { registerSchema, type RegisterValues } from "@hr/features/auth/schemas"
import { useAppForm } from "@hr/lib/form"
import { registerRequest } from "@hr/services/auth"
import { getErrorMessage } from "@hr/services/http"
import { useAuthStore } from "@hr/store/auth-store"

export function RegisterForm() {
  const router = useRouter()
  const setSession = useAuthStore((state) => state.setSession)
  const [formError, setFormError] = useState<string | null>(null)

  const form = useAppForm(registerSchema, {
    defaultValues: {
      name: "",
      email: "",
      organizationName: "",
      password: "",
      confirmPassword: "",
    },
  })

  const submitting = form.formState.isSubmitting

  async function onSubmit(values: RegisterValues) {
    setFormError(null)

    try {
      const session = await registerRequest({
        name: values.name,
        email: values.email,
        password: values.password,
        organizationName: values.organizationName,
      })
      setSession(session)
      router.replace(paths.dashboard)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to create your account"))
    }
  }

  function onInvalid() {
    setFormError("Check the highlighted fields and try again.")
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create your workspace</CardTitle>
        <CardDescription>
          This account becomes the Super admin for your organization.
        </CardDescription>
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
            <Field data-invalid={!!form.formState.errors.organizationName || undefined}>
              <FieldLabel htmlFor="organizationName" required>
                Organization
              </FieldLabel>
              <Input
                id="organizationName"
                autoComplete="organization"
                placeholder="Acme Consulting"
                required
                aria-invalid={!!form.formState.errors.organizationName}
                {...form.register("organizationName")}
              />
              <FieldError errors={[form.formState.errors.organizationName]} />
            </Field>
            <Field data-invalid={!!form.formState.errors.name || undefined}>
              <FieldLabel htmlFor="name" required>
                Your name
              </FieldLabel>
              <Input
                id="name"
                autoComplete="name"
                placeholder="Jane Doe"
                required
                aria-invalid={!!form.formState.errors.name}
                {...form.register("name")}
              />
              <FieldError errors={[form.formState.errors.name]} />
            </Field>
            <Field data-invalid={!!form.formState.errors.email || undefined}>
              <FieldLabel htmlFor="email" required>
                Work email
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
              <FieldLabel htmlFor="password" required>
                Password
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
            {submitting ? "Creating workspace" : "Create workspace"}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href={paths.login} className="font-medium text-foreground hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  )
}

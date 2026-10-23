"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { AlertCircle } from "lucide-react"
import { toast } from "sonner"

import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { UserAvatar } from "@hr/components/layout/user-avatar"
import { LoadingState } from "@hr/components/shared/loading-state"
import { Alert, AlertDescription } from "@hr/components/ui/alert"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import { Spinner } from "@hr/components/ui/spinner"
import { paths } from "@hr/constants/paths"
import { profileFormSchema, splitDisplayName, type ProfileFormValues } from "@hr/features/profile/helpers"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { useAppForm } from "@hr/lib/form"
import { employeeKeys, getMyEmployee } from "@hr/services/employees"
import { isApiError, getErrorMessage } from "@hr/services/http"
import { updateOwnProfile, uploadOwnAvatar } from "@hr/services/profile"
import { useAuthStore } from "@hr/store/auth-store"

const AVATAR_MAX_BYTES = 2 * 1024 * 1024
const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"]

export function ProfileEditForm() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const setSession = useAuthStore((state) => state.setSession)
  const accessToken = useAuthStore((state) => state.accessToken)
  const refreshToken = useAuthStore((state) => state.refreshToken)
  const [formError, setFormError] = useState<string | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)

  const employeeQuery = useQuery({
    queryKey: employeeKeys.me,
    queryFn: getMyEmployee,
    retry: false,
  })

  const employeeMissing = isApiError(employeeQuery.error) && employeeQuery.error.status === 404
  const employee = employeeMissing ? null : employeeQuery.data
  const names = splitDisplayName(employee?.fullName || user?.name || "")

  const defaults = useMemo<ProfileFormValues>(
    () => ({
      firstName: employee?.firstName ?? names.firstName,
      lastName: employee?.lastName ?? names.lastName,
      phone: employee?.phone ?? "",
      line1: employee?.address.line1 ?? "",
      city: employee?.address.city ?? "",
      state: employee?.address.state ?? "",
      country: employee?.address.country ?? "",
    }),
    [employee, names.firstName, names.lastName]
  )

  const form = useAppForm(profileFormSchema, { defaultValues: defaults })

  useEffect(() => {
    form.reset(defaults)
  }, [defaults, form.reset])

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview)
      }
    }
  }, [preview])

  if (!user || !accessToken) {
    return null
  }

  if (employeeQuery.isLoading) {
    return (
      <PageContainer>
        <LoadingState label="Loading profile" />
      </PageContainer>
    )
  }

  if (employeeQuery.isError && !employeeMissing) {
    return (
      <PageContainer>
        <QueryErrorState
          title="Unable to load profile"
          message={getErrorMessage(employeeQuery.error, "Unable to load your profile")}
          onRetry={() => void employeeQuery.refetch()}
        />
      </PageContainer>
    )
  }

  function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }
    if (!AVATAR_TYPES.includes(file.type)) {
      setFormError("Upload a JPG, PNG, WebP, or GIF image.")
      return
    }
    if (file.size > AVATAR_MAX_BYTES) {
      setFormError("Profile photos must be 2 MB or smaller.")
      return
    }
    setFormError(null)
    if (preview) {
      URL.revokeObjectURL(preview)
    }
    setPendingFile(file)
    setPreview(URL.createObjectURL(file))
  }

  async function onSubmit(values: ProfileFormValues) {
    if (!accessToken) {
      return
    }
    setFormError(null)
    try {
      let nextUser = await updateOwnProfile({
        firstName: values.firstName,
        lastName: values.lastName || undefined,
        phone: employee ? values.phone : undefined,
        address: employee
          ? {
              line1: values.line1,
              city: values.city,
              state: values.state,
              country: values.country,
            }
          : undefined,
      })

      if (pendingFile) {
        setUploading(true)
        nextUser = await uploadOwnAvatar(pendingFile)
      }

      setSession({
        user: nextUser,
        accessToken,
        refreshToken: refreshToken ?? undefined,
      })
      await queryClient.invalidateQueries({ queryKey: employeeKeys.me })
      toast.success("Profile updated")
      router.push(paths.profile)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to update your profile"))
    } finally {
      setUploading(false)
    }
  }

  const submitting = form.formState.isSubmitting || uploading
  const avatarSrc = preview || user.profileImage || employee?.profileImage || ""

  return (
    <PageContainer>
      <PageHeader
        title="Edit profile"
        description="Update the details you can change on your own account."
        actions={
          <Button nativeButton={false} render={<Link href={paths.profile} />} variant="outline">
            Cancel
          </Button>
        }
      />

      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)} noValidate>
        {formError ? (
          <Alert variant="destructive">
            <AlertCircle />
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle>Profile photo</CardTitle>
            <CardDescription>JPG, PNG, WebP, or GIF up to 2 MB.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <UserAvatar name={`${defaults.firstName} ${defaults.lastName}`} src={avatarSrc} size="lg" />
            <Field>
              <FieldLabel htmlFor="avatar">Choose photo</FieldLabel>
              <Input id="avatar" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={onFileChange} />
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Personal information</CardTitle>
            <CardDescription>Email stays on your account and cannot be changed here.</CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!form.formState.errors.firstName || undefined}>
                <FieldLabel htmlFor="firstName" required>
                  First name
                </FieldLabel>
                <Input id="firstName" placeholder="Aarav" {...form.register("firstName")} />
                <FieldError errors={[form.formState.errors.firstName]} />
              </Field>
              <Field data-invalid={!!form.formState.errors.lastName || undefined}>
                <FieldLabel htmlFor="lastName">Last name</FieldLabel>
                <Input id="lastName" placeholder="Mehta" {...form.register("lastName")} />
                <FieldError errors={[form.formState.errors.lastName]} />
              </Field>
              <Field className="sm:col-span-2">
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input id="email" value={user.email} disabled readOnly />
              </Field>
              {employee ? (
                <>
                  <Field>
                    <FieldLabel htmlFor="phone">Phone</FieldLabel>
                    <Input id="phone" placeholder="+91 98765 43210" {...form.register("phone")} />
                  </Field>
                  <Field className="sm:col-span-2">
                    <FieldLabel htmlFor="line1">Address</FieldLabel>
                    <Input id="line1" placeholder="12 MG Road" {...form.register("line1")} />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="city">City</FieldLabel>
                    <Input id="city" placeholder="Bengaluru" {...form.register("city")} />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="state">State</FieldLabel>
                    <Input id="state" placeholder="Karnataka" {...form.register("state")} />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="country">Country</FieldLabel>
                    <Input id="country" placeholder="India" {...form.register("country")} />
                  </Field>
                </>
              ) : null}
            </FieldGroup>
          </CardContent>
        </Card>

        <Button type="submit" disabled={submitting}>
          {submitting ? <Spinner data-icon="inline-start" /> : null}
          {submitting ? "Saving" : "Save changes"}
        </Button>
      </form>
    </PageContainer>
  )
}

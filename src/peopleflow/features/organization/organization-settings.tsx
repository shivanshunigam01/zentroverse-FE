"use client"

import { useEffect, useState } from "react"
import { Controller } from "react-hook-form"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { AlertCircle } from "lucide-react"
import { toast } from "sonner"

import { Alert, AlertDescription } from "@hr/components/ui/alert"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import { Checkbox } from "@hr/components/ui/checkbox"
import { Field, FieldError, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import { Spinner } from "@hr/components/ui/spinner"
import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { LoadingState } from "@hr/components/shared/loading-state"
import {
  COMPANY_SIZES,
  DATE_FORMATS,
  DEFAULT_WORKING_DAYS,
  TIMEZONES,
  WEEKDAY_LABELS,
  WEEKDAYS,
  type CompanySize,
} from "@hr/constants/organization"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import {
  organizationFormSchema,
  type OrganizationFormValues,
} from "@hr/features/organization/schemas"
import { paths } from "@hr/constants/paths"
import { appConfig } from "@hr/constants/app"
import { useAppForm } from "@hr/lib/form"
import { getErrorMessage } from "@hr/services/http"
import {
  getOrganization,
  organizationKeys,
  updateOrganization,
} from "@hr/services/organization"
import { useAuthStore } from "@hr/store/auth-store"
import type { Organization } from "@hr/types/organization"

function toFormValues(organization: Organization): OrganizationFormValues {
  return {
    name: organization.name,
    logo: organization.logo,
    industry: organization.industry,
    companySize: COMPANY_SIZES.includes(organization.companySize as CompanySize)
      ? (organization.companySize as CompanySize)
      : "",
    email: organization.email,
    phone: organization.phone,
    address: organization.address,
    timezone: organization.timezone || "Asia/Kolkata",
    workingDays: (() => {
      const days = organization.workingDays.filter((day): day is (typeof WEEKDAYS)[number] =>
        WEEKDAYS.includes(day as (typeof WEEKDAYS)[number])
      )
      return days.length > 0 ? days : [...DEFAULT_WORKING_DAYS]
    })(),
    workingHours: organization.workingHours,
    settings: {
      dateFormat: DATE_FORMATS.includes(
        organization.settings.dateFormat as (typeof DATE_FORMATS)[number]
      )
        ? (organization.settings.dateFormat as (typeof DATE_FORMATS)[number])
        : "DD/MM/YYYY",
      weekStartsOn:
        organization.settings.weekStartsOn === "sunday" ? "sunday" : "monday",
    },
  }
}

export function OrganizationSettings() {
  const queryClient = useQueryClient()
  const [formError, setFormError] = useState<string | null>(null)
  const query = useQuery({
    queryKey: organizationKeys.organization,
    queryFn: getOrganization,
  })

  const form = useAppForm<OrganizationFormValues>(organizationFormSchema, {
    defaultValues: {
      name: "",
      logo: "",
      industry: "",
      companySize: "",
      email: "",
      phone: "",
      address: {
        line1: "",
        line2: "",
        city: "",
        state: "",
        postalCode: "",
        country: "",
      },
      timezone: "Asia/Kolkata",
      workingDays: [...DEFAULT_WORKING_DAYS],
      workingHours: { start: "09:00", end: "18:00" },
      settings: { dateFormat: "DD/MM/YYYY", weekStartsOn: "monday" },
    },
  })

  useEffect(() => {
    if (query.data) {
      form.reset(toFormValues(query.data))
    }
  }, [form.reset, query.data])

  const submitting = form.formState.isSubmitting

  async function onSubmit(values: OrganizationFormValues) {
    setFormError(null)

    try {
      const organization = await updateOrganization({
        ...values as Organization,
        companySize: values.companySize || null,
      })
      await queryClient.invalidateQueries({ queryKey: organizationKeys.organization })
      form.reset(toFormValues(organization))

      const session = useAuthStore.getState()
      if (session.user && session.accessToken) {
        session.setSession({
          accessToken: session.accessToken,
          user: { ...session.user, organizationName: organization.name },
        })
      }

      toast.success("Organization settings saved")
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to save organization settings"))
    }
  }

  return (
    <PageContainer>
      <PageHeader
        title="Organization Settings"
        description="Company profile, working hours, and workspace defaults for this tenant."
      />

      {query.isLoading ? (
        <LoadingState
          label="Loading organization"
          description="Fetching company profile and working hours."
        />
      ) : query.isError ? (
        <QueryErrorState
          message={getErrorMessage(query.error, "Unable to load organization settings")}
          onRetry={() => query.refetch()}
        />
      ) : (
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          {formError ? (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}

          <Card>
            {/* <CardHeader>
              <CardTitle>Public career page</CardTitle>
              <CardDescription>
                Open mandates are listed here. Candidates apply without signing in.
              </CardDescription>
            </CardHeader> */}
            <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-mono text-sm break-all text-muted-foreground">
                {query.data?.slug
                  ? `${appConfig.url}${paths.careers}`
                  : "Save a company name to generate a career page URL."}
              </p>
              {query.data?.slug ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={async () => {
                    const url = `${appConfig.url}${paths.careers}`
                    await navigator.clipboard.writeText(url)
                    toast.success("Career page link copied")
                  }}
                >
                  Copy link
                </Button>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Company profile</CardTitle>
              <CardDescription>Visible across PeopleFlow for this organization.</CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field data-invalid={!!form.formState.errors.name || undefined}>
                    <FieldLabel htmlFor="org-name" required>
                      Name
                    </FieldLabel>
                    <Input id="org-name" placeholder="PeopleFlow Consulting" {...form.register("name")} />
                    <FieldError errors={[form.formState.errors.name]} />
                  </Field>
                  <Field data-invalid={!!form.formState.errors.industry || undefined}>
                    <FieldLabel htmlFor="org-industry">Industry</FieldLabel>
                    <Input id="org-industry" placeholder="Recruitment consultancy" {...form.register("industry")} />
                    <FieldError errors={[form.formState.errors.industry]} />
                  </Field>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field data-invalid={!!form.formState.errors.logo || undefined}>
                    <FieldLabel htmlFor="org-logo">Logo URL</FieldLabel>
                    <Input id="org-logo" placeholder="https://cdn.company.com/logo.png" {...form.register("logo")} />
                    <FieldError errors={[form.formState.errors.logo]} />
                  </Field>
                  <Field data-invalid={!!form.formState.errors.companySize || undefined}>
                    <FieldLabel htmlFor="org-size">Company size</FieldLabel>
                    <NativeSelect id="org-size" className="w-full min-w-0" {...form.register("companySize")}>
                      <option value="">Not specified</option>
                      {COMPANY_SIZES.map((size) => (
                        <option key={size} value={size}>
                          {size} employees
                        </option>
                      ))}
                    </NativeSelect>
                    <FieldError errors={[form.formState.errors.companySize]} />
                  </Field>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field data-invalid={!!form.formState.errors.email || undefined}>
                    <FieldLabel htmlFor="org-email">Email</FieldLabel>
                    <Input id="org-email" type="email" placeholder="hr@company.com" {...form.register("email")} />
                    <FieldError errors={[form.formState.errors.email]} />
                  </Field>
                  <Field data-invalid={!!form.formState.errors.phone || undefined}>
                    <FieldLabel htmlFor="org-phone">Phone</FieldLabel>
                    <Input id="org-phone" placeholder="+91 80 1234 5678" {...form.register("phone")} />
                    <FieldError errors={[form.formState.errors.phone]} />
                  </Field>
                </div>
              </FieldGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Address</CardTitle>
              <CardDescription>Used on letters and official records.</CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <Field data-invalid={!!form.formState.errors.address?.line1 || undefined}>
                  <FieldLabel htmlFor="org-line1">Address line 1</FieldLabel>
                  <Input id="org-line1" placeholder="12 MG Road" {...form.register("address.line1")} />
                  <FieldError errors={[form.formState.errors.address?.line1]} />
                </Field>
                <Field data-invalid={!!form.formState.errors.address?.line2 || undefined}>
                  <FieldLabel htmlFor="org-line2">Address line 2</FieldLabel>
                  <Input id="org-line2" placeholder="Koramangala" {...form.register("address.line2")} />
                  <FieldError errors={[form.formState.errors.address?.line2]} />
                </Field>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field data-invalid={!!form.formState.errors.address?.city || undefined}>
                    <FieldLabel htmlFor="org-city">City</FieldLabel>
                    <Input id="org-city" placeholder="Bengaluru" {...form.register("address.city")} />
                    <FieldError errors={[form.formState.errors.address?.city]} />
                  </Field>
                  <Field data-invalid={!!form.formState.errors.address?.state || undefined}>
                    <FieldLabel htmlFor="org-state">State</FieldLabel>
                    <Input id="org-state" placeholder="Karnataka" {...form.register("address.state")} />
                    <FieldError errors={[form.formState.errors.address?.state]} />
                  </Field>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field data-invalid={!!form.formState.errors.address?.postalCode || undefined}>
                    <FieldLabel htmlFor="org-postal">Postal code</FieldLabel>
                    <Input id="org-postal" placeholder="560001" {...form.register("address.postalCode")} />
                    <FieldError errors={[form.formState.errors.address?.postalCode]} />
                  </Field>
                  <Field data-invalid={!!form.formState.errors.address?.country || undefined}>
                    <FieldLabel htmlFor="org-country">Country</FieldLabel>
                    <Input id="org-country" placeholder="India" {...form.register("address.country")} />
                    <FieldError errors={[form.formState.errors.address?.country]} />
                  </Field>
                </div>
              </FieldGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Working hours</CardTitle>
              <CardDescription>Timezone, working days, and office hours.</CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="org-timezone" required>
                    Timezone
                  </FieldLabel>
                  <NativeSelect id="org-timezone" className="w-full min-w-0" {...form.register("timezone")}>
                    {query.data?.timezone &&
                    !(TIMEZONES as readonly string[]).includes(query.data.timezone) ? (
                      <option value={query.data.timezone}>{query.data.timezone}</option>
                    ) : null}
                    {TIMEZONES.map((zone) => (
                      <option key={zone} value={zone}>
                        {zone}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field data-invalid={!!form.formState.errors.workingDays || undefined}>
                  <FieldLabel required>Working days</FieldLabel>
                  <Controller
                    control={form.control}
                    name="workingDays"
                    render={({ field }) => (
                      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                        {WEEKDAYS.map((day) => (
                          <label key={day} className="flex items-center gap-2 text-sm">
                            <Checkbox
                              checked={field.value.includes(day)}
                              onCheckedChange={(checked) => {
                                field.onChange(
                                  WEEKDAYS.filter((item) =>
                                    item === day ? Boolean(checked) : field.value.includes(item)
                                  )
                                )
                              }}
                            />
                            {WEEKDAY_LABELS[day]}
                          </label>
                        ))}
                      </div>
                    )}
                  />
                  <FieldError errors={[form.formState.errors.workingDays]} />
                </Field>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field data-invalid={!!form.formState.errors.workingHours?.start || undefined}>
                    <FieldLabel htmlFor="org-start" required>
                      Start
                    </FieldLabel>
                    <Input id="org-start" type="time" {...form.register("workingHours.start")} />
                    <FieldError errors={[form.formState.errors.workingHours?.start]} />
                  </Field>
                  <Field data-invalid={!!form.formState.errors.workingHours?.end || undefined}>
                    <FieldLabel htmlFor="org-end" required>
                      End
                    </FieldLabel>
                    <Input id="org-end" type="time" {...form.register("workingHours.end")} />
                    <FieldError errors={[form.formState.errors.workingHours?.end]} />
                  </Field>
                </div>
              </FieldGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Preferences</CardTitle>
              <CardDescription>Date format and the first day of the week.</CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="org-date-format">Date format</FieldLabel>
                    <NativeSelect
                      id="org-date-format"
                      className="w-full min-w-0"
                      {...form.register("settings.dateFormat")}
                    >
                      {DATE_FORMATS.map((format) => (
                        <option key={format} value={format}>
                          {format}
                        </option>
                      ))}
                    </NativeSelect>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="org-week-start">Week starts on</FieldLabel>
                    <NativeSelect
                      id="org-week-start"
                      className="w-full min-w-0"
                      {...form.register("settings.weekStartsOn")}
                    >
                      <option value="monday">Monday</option>
                      <option value="sunday">Sunday</option>
                    </NativeSelect>
                  </Field>
                </div>
              </FieldGroup>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" disabled={submitting}>
              {submitting ? <Spinner data-icon="inline-start" /> : null}
              {submitting ? "Saving" : "Save settings"}
            </Button>
          </div>
        </form>
      )}
    </PageContainer>
  )
}

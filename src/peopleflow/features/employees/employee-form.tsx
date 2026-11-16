"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { AlertCircle } from "lucide-react"
import { toast } from "sonner"

import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { LoadingState } from "@hr/components/shared/loading-state"
import { Alert, AlertDescription } from "@hr/components/ui/alert"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import { Spinner } from "@hr/components/ui/spinner"
import {
  EMERGENCY_RELATIONSHIPS,
  EMERGENCY_RELATIONSHIP_LABELS,
  EMPLOYABLE_ROLES,
  EMPLOYMENT_STATUSES,
  EMPLOYMENT_STATUS_LABELS,
  EMPLOYMENT_TYPES,
  EMPLOYMENT_TYPE_LABELS,
  GENDERS,
  GENDER_LABELS,
  WORK_LOCATIONS,
  WORK_LOCATION_LABELS,
} from "@hr/constants/employees"
import { paths } from "@hr/constants/paths"
import { formatRole } from "@hr/constants/roles"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import {
  employeeFormSchema,
  type EmployeeFormValues,
} from "@hr/features/employees/schemas"
import { passwordSchema } from "@hr/features/auth/schemas"
import { toEmployeePayload } from "@hr/features/employees/helpers"
import { applyApiFieldErrors, useAppForm } from "@hr/lib/form"
import { getErrorMessage } from "@hr/services/http"
import { dashboardKeys } from "@hr/services/dashboard"
import {
  createEmployee,
  employeeKeys,
  getEmployee,
  listEmployees,
  updateEmployee,
} from "@hr/services/employees"
import { listDepartments, listDesignations, organizationKeys } from "@hr/services/organization"

const emptyValues: EmployeeFormValues = {
  firstName: "",
  lastName: "",
  email: "",
  role: "EMPLOYEE",
  profileImage: "",
  phone: "",
  dateOfBirth: "",
  gender: "",
  address: {
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
  },
  departmentId: "",
  designationId: "",
  managerId: "",
  joiningDate: "",
  employmentType: "full_time",
  employmentStatus: "active",
  workLocation: "office",
  emergencyName: "",
  emergencyRelationship: "",
  emergencyPhone: "",
  password: "",
}

export function EmployeeForm({ employeeId }: { employeeId?: string }) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const isEdit = Boolean(employeeId)
  const [formError, setFormError] = useState<string | null>(null)

  const employeeQuery = useQuery({
    queryKey: employeeKeys.detail(employeeId ?? ""),
    queryFn: () => getEmployee(employeeId!),
    enabled: isEdit,
  })

  const departmentsQuery = useQuery({
    queryKey: organizationKeys.departments({ limit: 50, page: 1, isActive: "true" }),
    queryFn: () => listDepartments({ limit: 50, page: 1, isActive: "true" }),
  })

  const designationsQuery = useQuery({
    queryKey: organizationKeys.designations({ limit: 50, page: 1, isActive: "true" }),
    queryFn: () => listDesignations({ limit: 50, page: 1, isActive: "true" }),
  })

  const managersQuery = useQuery({
    queryKey: employeeKeys.list({ limit: 50, page: 1, employmentStatus: "active" }),
    queryFn: () => listEmployees({ limit: 50, page: 1, employmentStatus: "active" }),
  })

  const form = useAppForm(employeeFormSchema, {
    defaultValues: emptyValues,
  })

  useEffect(() => {
    if (!employeeQuery.data) {
      return
    }

    const employee = employeeQuery.data
    form.reset({
      firstName: employee.firstName,
      lastName: employee.lastName,
      email: employee.user?.email ?? "",
      role:
        employee.user?.role === "HR_ADMIN" || employee.user?.role === "MANAGER"
          ? employee.user.role
          : "EMPLOYEE",
      profileImage: employee.profileImage,
      phone: employee.phone,
      dateOfBirth: employee.dateOfBirth ?? "",
      gender: employee.gender ?? "",
      address: employee.address,
      departmentId: employee.departmentId ?? "",
      designationId: employee.designationId ?? "",
      managerId: employee.managerId ?? "",
      joiningDate: employee.joiningDate ?? "",
      employmentType: employee.employmentType,
      employmentStatus: employee.employmentStatus,
      workLocation: employee.workLocation,
      emergencyName: employee.emergencyContact.name,
      emergencyRelationship: employee.emergencyContact.relationship ?? "",
      emergencyPhone: employee.emergencyContact.phone,
      password: "",
    })
  }, [employeeQuery.data, form.reset])

  const departmentId = form.watch("departmentId")
  const designations = useMemo(() => {
    const items = designationsQuery.data?.items ?? []
    if (!departmentId) {
      return items
    }
    return items.filter((item) => item.departmentId === departmentId)
  }, [departmentId, designationsQuery.data?.items])

  useEffect(() => {
    const current = form.getValues("designationId")
    if (current && departmentId && !designations.some((item) => item.id === current)) {
      form.setValue("designationId", "")
    }
  }, [departmentId, designations, form])

  const submitting = form.formState.isSubmitting

  async function onSubmit(values: EmployeeFormValues) {
    setFormError(null)

    if (!isEdit) {
      const passwordResult = passwordSchema.safeParse(values.password)
      if (!passwordResult.success) {
        form.setError("password", {
          message: passwordResult.error.issues[0]?.message ?? "Enter a temporary password",
        })
        return
      }
    }

    const payloadValues = {
      ...values,
      password: isEdit ? "" : values.password,
    } as EmployeeFormValues
    const payload = toEmployeePayload(payloadValues, isEdit)

    try {
      if (isEdit && employeeId) {
        await updateEmployee(employeeId, payload)
        toast.success("Employee updated")
        router.push(`${paths.employees}/${employeeId}`)
      } else {
        const created = await createEmployee(payload)
        toast.success("Employee created")
        router.push(`${paths.employees}/${created.id}`)
      }
      await queryClient.invalidateQueries({ queryKey: ["employees"] })
      await queryClient.invalidateQueries({ queryKey: ["employee"] })
      await queryClient.invalidateQueries({ queryKey: dashboardKeys.summary })
    } catch (error) {
      const hasFieldErrors = applyApiFieldErrors(error, form.setError, {
        emergencyContact: "emergencyRelationship",
      })
      setFormError(
        hasFieldErrors ? null : getErrorMessage(error, "Unable to save this employee")
      )
    }
  }

  if (isEdit && employeeQuery.isLoading) {
    return (
      <PageContainer>
        <PageHeader title="Edit employee" description="Update this people record." />
        <LoadingState label="Loading employee" />
      </PageContainer>
    )
  }

  if (isEdit && employeeQuery.isError) {
    return (
      <PageContainer>
        <PageHeader title="Edit employee" description="Update this people record." />
        <QueryErrorState
          message={getErrorMessage(employeeQuery.error, "Unable to load this employee")}
          onRetry={() => employeeQuery.refetch()}
        />
      </PageContainer>
    )
  }

  const errors = form.formState.errors

  return (
    <PageContainer>
      <PageHeader
        title={isEdit ? "Edit employee" : "Add employee"}
        description={
          isEdit
            ? "Update personal, employment, and emergency details."
            : "Create a people record and a sign-in account. An employee code is assigned automatically."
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
            <CardTitle>Personal information</CardTitle>
            <CardDescription>Identity and contact details.</CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field data-invalid={!!errors.firstName || undefined}>
                  <FieldLabel htmlFor="firstName" required>
                    First name
                  </FieldLabel>
                  <Input id="firstName" placeholder="Aarav" {...form.register("firstName")} />
                  <FieldError errors={[errors.firstName]} />
                </Field>
                <Field data-invalid={!!errors.lastName || undefined}>
                  <FieldLabel htmlFor="lastName" required>
                    Last name
                  </FieldLabel>
                  <Input id="lastName" placeholder="Mehta" {...form.register("lastName")} />
                  <FieldError errors={[errors.lastName]} />
                </Field>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field data-invalid={!!errors.phone || undefined}>
                  <FieldLabel htmlFor="phone">Phone</FieldLabel>
                  <Input id="phone" placeholder="+91 98765 43210" {...form.register("phone")} />
                  <FieldError errors={[errors.phone]} />
                </Field>
                <Field data-invalid={!!errors.dateOfBirth || undefined}>
                  <FieldLabel htmlFor="dateOfBirth">Date of birth</FieldLabel>
                  <Input id="dateOfBirth" type="date" {...form.register("dateOfBirth")} />
                  <FieldError errors={[errors.dateOfBirth]} />
                </Field>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field data-invalid={!!errors.gender || undefined}>
                  <FieldLabel htmlFor="gender">Gender</FieldLabel>
                  <NativeSelect id="gender" className="w-full min-w-0" {...form.register("gender")}>
                    <option value="">Not specified</option>
                    {GENDERS.map((gender) => (
                      <option key={gender} value={gender}>
                        {GENDER_LABELS[gender]}
                      </option>
                    ))}
                  </NativeSelect>
                  <FieldError errors={[errors.gender]} />
                </Field>
                <Field data-invalid={!!errors.profileImage || undefined}>
                  <FieldLabel htmlFor="profileImage">Profile image URL</FieldLabel>
                  <Input id="profileImage" placeholder="https://cdn.company.com/photo.jpg" {...form.register("profileImage")} />
                  <FieldError errors={[errors.profileImage]} />
                </Field>
              </div>
              <Field data-invalid={!!errors.address?.line1 || undefined}>
                <FieldLabel htmlFor="line1">Address line 1</FieldLabel>
                <Input id="line1" placeholder="12 MG Road" {...form.register("address.line1")} />
                <FieldError errors={[errors.address?.line1]} />
              </Field>
              <Field data-invalid={!!errors.address?.line2 || undefined}>
                <FieldLabel htmlFor="line2">Address line 2</FieldLabel>
                <Input id="line2" placeholder="Near Metro Station" {...form.register("address.line2")} />
                <FieldError errors={[errors.address?.line2]} />
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field data-invalid={!!errors.address?.city || undefined}>
                  <FieldLabel htmlFor="city">City</FieldLabel>
                  <Input id="city" placeholder="Bengaluru" {...form.register("address.city")} />
                  <FieldError errors={[errors.address?.city]} />
                </Field>
                <Field data-invalid={!!errors.address?.state || undefined}>
                  <FieldLabel htmlFor="state">State</FieldLabel>
                  <Input id="state" placeholder="Karnataka" {...form.register("address.state")} />
                  <FieldError errors={[errors.address?.state]} />
                </Field>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field data-invalid={!!errors.address?.postalCode || undefined}>
                  <FieldLabel htmlFor="postalCode">Postal code</FieldLabel>
                  <Input id="postalCode" placeholder="560001" {...form.register("address.postalCode")} />
                  <FieldError errors={[errors.address?.postalCode]} />
                </Field>
                <Field data-invalid={!!errors.address?.country || undefined}>
                  <FieldLabel htmlFor="country">Country</FieldLabel>
                  <Input id="country" placeholder="India" {...form.register("address.country")} />
                  <FieldError errors={[errors.address?.country]} />
                </Field>
              </div>
            </FieldGroup>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
            <CardDescription>
              {isEdit
                ? "Work email and role for this employee."
                : "Creates a login. Share the password securely."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field data-invalid={!!errors.email || undefined}>
                  <FieldLabel htmlFor="email" required>
                    Work email
                  </FieldLabel>
                  <Input id="email" type="email" placeholder="aarav.mehta@company.com" {...form.register("email")} />
                  <FieldError errors={[errors.email]} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="role">Role</FieldLabel>
                  <NativeSelect id="role" className="w-full min-w-0" {...form.register("role")}>
                    {EMPLOYABLE_ROLES.map((role) => (
                      <option key={role} value={role}>
                        {formatRole(role)}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
              </div>
              {!isEdit ? (
                <Field data-invalid={!!errors.password || undefined}>
                  <FieldLabel htmlFor="password" required>
                    Temporary password
                  </FieldLabel>
                  <Input id="password" type="password" placeholder="Temporary password" {...form.register("password")} />
                  <FieldError errors={[errors.password]} />
                </Field>
              ) : null}
            </FieldGroup>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Employment</CardTitle>
            <CardDescription>Team, title, manager, and working arrangement.</CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field data-invalid={!!errors.departmentId || undefined}>
                  <FieldLabel htmlFor="departmentId">Department</FieldLabel>
                  <NativeSelect
                    id="departmentId"
                    className="w-full min-w-0"
                    {...form.register("departmentId")}
                  >
                    <option value="">No department</option>
                    {(departmentsQuery.data?.items ?? []).map((department) => (
                      <option key={department.id} value={department.id}>
                        {department.name}
                      </option>
                    ))}
                  </NativeSelect>
                  <FieldError errors={[errors.departmentId]} />
                </Field>
                <Field data-invalid={!!errors.designationId || undefined}>
                  <FieldLabel htmlFor="designationId">Designation</FieldLabel>
                  <NativeSelect
                    id="designationId"
                    className="w-full min-w-0"
                    {...form.register("designationId")}
                  >
                    <option value="">No designation</option>
                    {designations.map((designation) => (
                      <option key={designation.id} value={designation.id}>
                        {designation.title}
                      </option>
                    ))}
                  </NativeSelect>
                  <FieldError errors={[errors.designationId]} />
                </Field>
              </div>
              <Field>
                <FieldLabel htmlFor="managerId">Manager</FieldLabel>
                <NativeSelect id="managerId" className="w-full min-w-0" {...form.register("managerId")}>
                  <option value="">No manager</option>
                  {(managersQuery.data?.items ?? [])
                    .filter((item) => item.id !== employeeId)
                    .map((manager) => (
                      <option key={manager.id} value={manager.id}>
                        {manager.fullName} · {manager.employeeCode}
                      </option>
                    ))}
                </NativeSelect>
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field data-invalid={!!errors.joiningDate || undefined}>
                  <FieldLabel htmlFor="joiningDate">Joining date</FieldLabel>
                  <Input id="joiningDate" type="date" {...form.register("joiningDate")} />
                  <FieldError errors={[errors.joiningDate]} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="employmentType">Employment type</FieldLabel>
                  <NativeSelect
                    id="employmentType"
                    className="w-full min-w-0"
                    {...form.register("employmentType")}
                  >
                    {EMPLOYMENT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {EMPLOYMENT_TYPE_LABELS[type]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="employmentStatus">Status</FieldLabel>
                  <NativeSelect
                    id="employmentStatus"
                    className="w-full min-w-0"
                    {...form.register("employmentStatus")}
                  >
                    {EMPLOYMENT_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {EMPLOYMENT_STATUS_LABELS[status]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field>
                  <FieldLabel htmlFor="workLocation">Work location</FieldLabel>
                  <NativeSelect
                    id="workLocation"
                    className="w-full min-w-0"
                    {...form.register("workLocation")}
                  >
                    {WORK_LOCATIONS.map((location) => (
                      <option key={location} value={location}>
                        {WORK_LOCATION_LABELS[location]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
              </div>
            </FieldGroup>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Emergency contact</CardTitle>
            <CardDescription>Who to reach if something happens at work.</CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field data-invalid={!!errors.emergencyName || undefined}>
                  <FieldLabel htmlFor="emergencyName">Name</FieldLabel>
                  <Input id="emergencyName" placeholder="Neha Mehta" {...form.register("emergencyName")} />
                  <FieldError errors={[errors.emergencyName]} />
                </Field>
                <Field data-invalid={!!errors.emergencyRelationship || undefined}>
                  <FieldLabel htmlFor="emergencyRelationship">Relationship</FieldLabel>
                  <NativeSelect
                    id="emergencyRelationship"
                    className="w-full min-w-0"
                    {...form.register("emergencyRelationship")}
                  >
                    <option value="">Not specified</option>
                    {EMERGENCY_RELATIONSHIPS.map((relationship) => (
                      <option key={relationship} value={relationship}>
                        {EMERGENCY_RELATIONSHIP_LABELS[relationship]}
                      </option>
                    ))}
                  </NativeSelect>
                  <FieldError errors={[errors.emergencyRelationship]} />
                </Field>
              </div>
              <Field data-invalid={!!errors.emergencyPhone || undefined}>
                <FieldLabel htmlFor="emergencyPhone">Phone</FieldLabel>
                <Input id="emergencyPhone" placeholder="+91 98765 43210" {...form.register("emergencyPhone")} />
                <FieldError errors={[errors.emergencyPhone]} />
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        <div className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            nativeButton={false}
            render={<Link href={employeeId ? `${paths.employees}/${employeeId}` : paths.employees} />}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? <Spinner data-icon="inline-start" /> : null}
            {submitting ? "Saving" : isEdit ? "Save changes" : "Create employee"}
          </Button>
        </div>
      </form>
    </PageContainer>
  )
}

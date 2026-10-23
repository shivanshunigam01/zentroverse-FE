"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Controller } from "react-hook-form"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { AlertCircle } from "lucide-react"
import { toast } from "sonner"

import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { LoadingState } from "@hr/components/shared/loading-state"
import { Alert, AlertDescription } from "@hr/components/ui/alert"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent } from "@hr/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import { Spinner } from "@hr/components/ui/spinner"
import { Switch } from "@hr/components/ui/switch"
import { Textarea } from "@hr/components/ui/textarea"
import { paths } from "@hr/constants/paths"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import {
  departmentFormSchema,
  type DepartmentFormValues,
} from "@hr/features/organization/schemas"
import { useAppForm } from "@hr/lib/form"
import { dashboardKeys } from "@hr/services/dashboard"
import { getErrorMessage } from "@hr/services/http"
import {
  createDepartment,
  getDepartment,
  listMembers,
  organizationKeys,
  updateDepartment,
} from "@hr/services/organization"

type DepartmentFormProps = {
  departmentId?: string
}

export function DepartmentForm({ departmentId }: DepartmentFormProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const isEdit = Boolean(departmentId)
  const [formError, setFormError] = useState<string | null>(null)

  const departmentQuery = useQuery({
    queryKey: organizationKeys.department(departmentId ?? ""),
    queryFn: () => getDepartment(departmentId!),
    enabled: isEdit,
  })

  const membersQuery = useQuery({
    queryKey: organizationKeys.members,
    queryFn: listMembers,
  })

  const form = useAppForm(departmentFormSchema, {
    defaultValues: {
      name: "",
      code: "",
      description: "",
      headId: "",
      isActive: true,
    },
  })

  useEffect(() => {
    if (!departmentQuery.data) {
      return
    }

    form.reset({
      name: departmentQuery.data.name,
      code: departmentQuery.data.code,
      description: departmentQuery.data.description,
      headId: departmentQuery.data.headId ?? "",
      isActive: departmentQuery.data.isActive,
    })
  }, [departmentQuery.data, form.reset])

  const submitting = form.formState.isSubmitting

  async function onSubmit(values: DepartmentFormValues) {
    setFormError(null)

    const body = {
      name: values.name,
      code: values.code,
      description: values.description,
      headId: values.headId || null,
      isActive: values.isActive,
    }

    try {
      if (isEdit && departmentId) {
        await updateDepartment(departmentId, body)
        toast.success("Department updated")
      } else {
        await createDepartment(body)
        toast.success("Department created")
      }

      await queryClient.invalidateQueries({ queryKey: ["departments"] })
      await queryClient.invalidateQueries({ queryKey: dashboardKeys.summary })
      router.push(paths.departments)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to save this department"))
    }
  }

  if (isEdit && departmentQuery.isLoading) {
    return (
      <PageContainer>
        <PageHeader title="Edit department" description="Update this team." />
        <LoadingState label="Loading department" />
      </PageContainer>
    )
  }

  if (isEdit && departmentQuery.isError) {
    return (
      <PageContainer>
        <PageHeader title="Edit department" description="Update this team." />
        <QueryErrorState
          message={getErrorMessage(departmentQuery.error, "Unable to load this department")}
          onRetry={() => departmentQuery.refetch()}
        />
      </PageContainer>
    )
  }

  return (
    <PageContainer width="narrow">
      <PageHeader
        title={isEdit ? "Edit department" : "Add department"}
        description={
          isEdit
            ? "Update the name, code, head, and status."
            : "Create a team in this organization."
        }
      />

      <Card>
        <CardContent className="pt-6">
          <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)} noValidate>
            {formError ? (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}

            <FieldGroup>
              <Field data-invalid={!!form.formState.errors.name || undefined}>
                <FieldLabel htmlFor="department-name" required>
                  Name
                </FieldLabel>
                <Input id="department-name" placeholder="Engineering" {...form.register("name")} />
                <FieldError errors={[form.formState.errors.name]} />
              </Field>
              <Field data-invalid={!!form.formState.errors.code || undefined}>
                <FieldLabel htmlFor="department-code" required>
                  Code
                </FieldLabel>
                <Input id="department-code" placeholder="ENG" {...form.register("code")} />
                <FieldError errors={[form.formState.errors.code]} />
              </Field>
              <Field data-invalid={!!form.formState.errors.description || undefined}>
                <FieldLabel htmlFor="department-description">Description</FieldLabel>
                <Textarea
                  id="department-description"
                  placeholder="Product engineering and platform teams"
                  {...form.register("description")}
                />
                <FieldError errors={[form.formState.errors.description]} />
              </Field>
              <Field>
                <FieldLabel htmlFor="department-head">Department head</FieldLabel>
                <NativeSelect
                  id="department-head"
                  className="w-full min-w-0"
                  disabled={membersQuery.isLoading}
                  {...form.register("headId")}
                >
                  <option value="">No head assigned</option>
                  {(membersQuery.data ?? []).map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name} · {member.email}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
              <Field orientation="horizontal">
                <Controller
                  control={form.control}
                  name="isActive"
                  render={({ field }) => (
                    <Switch
                      id="department-active"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
                <FieldLabel htmlFor="department-active">Active</FieldLabel>
              </Field>
            </FieldGroup>

            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                nativeButton={false}
                render={<Link href={paths.departments} />}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? <Spinner data-icon="inline-start" /> : null}
                {submitting ? "Saving" : isEdit ? "Save changes" : "Create department"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  )
}

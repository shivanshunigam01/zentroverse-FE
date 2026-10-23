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
  designationFormSchema,
  type DesignationFormValues,
} from "@hr/features/organization/schemas"
import { useAppForm } from "@hr/lib/form"
import { getErrorMessage } from "@hr/services/http"
import {
  createDesignation,
  getDesignation,
  listDepartments,
  organizationKeys,
  updateDesignation,
} from "@hr/services/organization"

type DesignationFormProps = {
  designationId?: string
}

export function DesignationForm({ designationId }: DesignationFormProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const isEdit = Boolean(designationId)
  const [formError, setFormError] = useState<string | null>(null)

  const designationQuery = useQuery({
    queryKey: organizationKeys.designation(designationId ?? ""),
    queryFn: () => getDesignation(designationId!),
    enabled: isEdit,
  })

  const departmentsQuery = useQuery({
    queryKey: organizationKeys.departments({ limit: 50, page: 1, isActive: "true" }),
    queryFn: () => listDepartments({ limit: 50, page: 1, isActive: "true" }),
  })

  const form = useAppForm(designationFormSchema, {
    defaultValues: {
      title: "",
      departmentId: "",
      description: "",
      isActive: true,
    },
  })

  useEffect(() => {
    if (!designationQuery.data) {
      return
    }

    form.reset({
      title: designationQuery.data.title,
      departmentId: designationQuery.data.departmentId,
      description: designationQuery.data.description,
      isActive: designationQuery.data.isActive,
    })
  }, [designationQuery.data, form.reset])

  const submitting = form.formState.isSubmitting
  const departments = departmentsQuery.data?.items ?? []
  const selectedDepartmentId = form.watch("departmentId")
  const selectedDepartmentMissing =
    Boolean(selectedDepartmentId) &&
    departments.every((department) => department.id !== selectedDepartmentId)

  async function onSubmit(values: DesignationFormValues) {
    setFormError(null)

    try {
      if (isEdit && designationId) {
        await updateDesignation(designationId, values)
        toast.success("Designation updated")
      } else {
        await createDesignation(values)
        toast.success("Designation created")
      }

      await queryClient.invalidateQueries({ queryKey: ["designations"] })
      router.push(paths.designations)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to save this designation"))
    }
  }

  if (isEdit && designationQuery.isLoading) {
    return (
      <PageContainer>
        <PageHeader title="Edit designation" description="Update this job title." />
        <LoadingState label="Loading designation" />
      </PageContainer>
    )
  }

  if (isEdit && designationQuery.isError) {
    return (
      <PageContainer>
        <PageHeader title="Edit designation" description="Update this job title." />
        <QueryErrorState
          message={getErrorMessage(designationQuery.error, "Unable to load this designation")}
          onRetry={() => designationQuery.refetch()}
        />
      </PageContainer>
    )
  }

  return (
    <PageContainer width="narrow">
      <PageHeader
        title={isEdit ? "Edit designation" : "Add designation"}
        description={
          isEdit
            ? "Update the title, department, and status."
            : "Create a job title and attach it to a department."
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

            {!departmentsQuery.isLoading && departments.length === 0 ? (
              <Alert>
                <AlertCircle />
                <AlertDescription>
                  Create a department before adding designations.{" "}
                  <Link href={paths.departmentNew} className="font-medium underline underline-offset-4">
                    Add department
                  </Link>
                </AlertDescription>
              </Alert>
            ) : null}

            <FieldGroup>
              <Field data-invalid={!!form.formState.errors.title || undefined}>
                <FieldLabel htmlFor="designation-title" required>
                  Title
                </FieldLabel>
                <Input id="designation-title" placeholder="Senior Software Engineer" {...form.register("title")} />
                <FieldError errors={[form.formState.errors.title]} />
              </Field>
              <Field data-invalid={!!form.formState.errors.departmentId || undefined}>
                <FieldLabel htmlFor="designation-department" required>
                  Department
                </FieldLabel>
                <NativeSelect
                  id="designation-department"
                  className="w-full min-w-0"
                  disabled={departmentsQuery.isLoading}
                  {...form.register("departmentId")}
                >
                  <option value="">Select a department</option>
                  {selectedDepartmentMissing && designationQuery.data?.department ? (
                    <option value={designationQuery.data.departmentId}>
                      {designationQuery.data.department.name}
                    </option>
                  ) : null}
                  {departments.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.name}
                    </option>
                  ))}
                </NativeSelect>
                <FieldError errors={[form.formState.errors.departmentId]} />
              </Field>
              <Field data-invalid={!!form.formState.errors.description || undefined}>
                <FieldLabel htmlFor="designation-description">Description</FieldLabel>
                <Textarea
                  id="designation-description"
                  placeholder="Owns backend services and APIs"
                  {...form.register("description")}
                />
                <FieldError errors={[form.formState.errors.description]} />
              </Field>
              <Field orientation="horizontal">
                <Controller
                  control={form.control}
                  name="isActive"
                  render={({ field }) => (
                    <Switch
                      id="designation-active"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
                <FieldLabel htmlFor="designation-active">Active</FieldLabel>
              </Field>
            </FieldGroup>

            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                nativeButton={false}
                render={<Link href={paths.designations} />}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting || (!isEdit && departments.length === 0)}>
                {submitting ? <Spinner data-icon="inline-start" /> : null}
                {submitting ? "Saving" : isEdit ? "Save changes" : "Create designation"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  )
}

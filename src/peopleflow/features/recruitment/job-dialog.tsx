"use client"

import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { AlertCircle } from "lucide-react"
import { toast } from "sonner"

import { Alert, AlertDescription } from "@hr/components/ui/alert"
import { Button } from "@hr/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@hr/components/ui/dialog"
import { Field, FieldError, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import { Textarea } from "@hr/components/ui/textarea"
import { EMPLOYMENT_TYPE_LABELS, EMPLOYMENT_TYPES } from "@hr/constants/employees"
import { JOB_STATUSES, JOB_STATUS_LABELS } from "@hr/constants/recruitment"
import { NativeSelect } from "@hr/features/organization/native-select"
import { jobFormSchema, type JobFormValues } from "@hr/features/recruitment/schemas"
import { useAppForm } from "@hr/lib/form"
import { listDepartments, organizationKeys } from "@hr/services/organization"
import { createJob, updateJob } from "@hr/services/recruitment"
import { getErrorMessage } from "@hr/services/http"
import type { RecruitmentJob } from "@hr/types/recruitment"

const emptyValues: JobFormValues = {
  title: "",
  departmentId: "",
  location: "",
  employmentType: "full_time",
  description: "",
  status: "open",
}

export function JobDialog({
  open,
  onOpenChange,
  job,
  onSaved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  job?: RecruitmentJob | null
  onSaved: () => Promise<void>
}) {
  const [formError, setFormError] = useState<string | null>(null)
  const form = useAppForm(jobFormSchema, { defaultValues: emptyValues })
  const departmentsQuery = useQuery({
    queryKey: organizationKeys.departments({ page: 1, limit: 50, isActive: "true" }),
    queryFn: () => listDepartments({ page: 1, limit: 50, isActive: "true" }),
    enabled: open,
  })

  useEffect(() => {
    if (!open) return
    setFormError(null)
    form.reset(
      job
        ? {
            title: job.title,
            departmentId: job.departmentId ?? "",
            location: job.location,
            employmentType: (EMPLOYMENT_TYPES.includes(job.employmentType as never)
              ? job.employmentType
              : "full_time") as JobFormValues["employmentType"],
            description: job.description,
            status: job.status,
          }
        : emptyValues
    )
  }, [form, job, open])

  const submitting = form.formState.isSubmitting

  async function onSubmit(values: JobFormValues) {
    setFormError(null)
    try {
      const payload = {
        title: values.title,
        departmentId: values.departmentId || undefined,
        location: values.location || undefined,
        employmentType: values.employmentType,
        description: values.description || undefined,
        status: values.status,
      }
      if (job) {
        await updateJob(job.id, payload)
        toast.success("Job updated")
      } else {
        await createJob(payload)
        toast.success("Job created")
      }
      await onSaved()
      onOpenChange(false)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to save this job"))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg" className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{job ? "Edit job" : "New job"}</DialogTitle>
          <DialogDescription>
            Open roles appear on the hiring board and the public career page. Close a role when you
            stop taking applications.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          {formError ? (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}
          <FieldGroup>
            <Field data-invalid={!!form.formState.errors.title || undefined}>
              <FieldLabel htmlFor="job-title" required>
                Title
              </FieldLabel>
              <Input id="job-title" placeholder="Senior React Engineer" {...form.register("title")} />
              <FieldError>{form.formState.errors.title?.message}</FieldError>
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!form.formState.errors.departmentId || undefined}>
                <FieldLabel htmlFor="job-department">Department</FieldLabel>
                <NativeSelect
                  id="job-department"
                  className="w-full min-w-0"
                  {...form.register("departmentId")}
                >
                  <option value="">Select a department</option>
                  {departmentsQuery.data?.items.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.name}
                    </option>
                  ))}
                </NativeSelect>
                <FieldError>{form.formState.errors.departmentId?.message}</FieldError>
              </Field>
              <Field>
                <FieldLabel htmlFor="job-type">Employment type</FieldLabel>
                <NativeSelect id="job-type" className="w-full min-w-0" {...form.register("employmentType")}>
                  {EMPLOYMENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {EMPLOYMENT_TYPE_LABELS[type]}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
              <Field>
                <FieldLabel htmlFor="job-location">Location</FieldLabel>
                <Input id="job-location" placeholder="Bengaluru / Remote" {...form.register("location")} />
                <FieldError>{form.formState.errors.location?.message}</FieldError>
              </Field>
              <Field>
                <FieldLabel htmlFor="job-status">Status</FieldLabel>
                <NativeSelect id="job-status" className="w-full min-w-0" {...form.register("status")}>
                  {JOB_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {JOB_STATUS_LABELS[status]}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
            </div>
            <Field data-invalid={!!form.formState.errors.description || undefined}>
              <FieldLabel htmlFor="job-description">Description</FieldLabel>
              <Textarea
                id="job-description"
                rows={5}
                placeholder="Role, responsibilities, and must-have skills"
                {...form.register("description")}
              />
              <FieldError>{form.formState.errors.description?.message}</FieldError>
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving" : job ? "Save job" : "Create job"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

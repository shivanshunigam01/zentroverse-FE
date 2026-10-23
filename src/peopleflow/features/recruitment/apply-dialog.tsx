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
import { NativeSelect } from "@hr/features/organization/native-select"
import { applyFormSchema, type ApplyFormValues } from "@hr/features/recruitment/schemas"
import { useAppForm } from "@hr/lib/form"
import { createApplication, listCandidates, recruitmentKeys } from "@hr/services/recruitment"
import { getErrorMessage } from "@hr/services/http"
import type { RecruitmentJob } from "@hr/types/recruitment"

const emptyValues: ApplyFormValues = {
  jobId: "",
  candidateId: "",
  name: "",
  email: "",
  phone: "",
  resume: "",
  experience: "0",
  skills: "",
  notes: "",
}

export function ApplyDialog({
  open,
  onOpenChange,
  jobs,
  defaultJobId,
  onSaved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  jobs: RecruitmentJob[]
  defaultJobId?: string
  onSaved: () => Promise<void>
}) {
  const [formError, setFormError] = useState<string | null>(null)
  const form = useAppForm(applyFormSchema, { defaultValues: emptyValues })
  const candidatesQuery = useQuery({
    queryKey: recruitmentKeys.candidates({ page: 1, limit: 50 }),
    queryFn: () => listCandidates({ page: 1, limit: 50 }),
    enabled: open,
  })

  useEffect(() => {
    if (!open) return
    setFormError(null)
    form.reset({
      ...emptyValues,
      jobId: defaultJobId ?? jobs.find((job) => job.status === "open")?.id ?? "",
    })
  }, [defaultJobId, form, jobs, open])

  const submitting = form.formState.isSubmitting
  const existingId = form.watch("candidateId")

  async function onSubmit(values: ApplyFormValues) {
    setFormError(null)
    try {
      await createApplication({
        jobId: values.jobId,
        candidateId: values.candidateId || undefined,
        name: values.candidateId ? undefined : values.name,
        email: values.candidateId ? undefined : values.email,
        phone: values.phone || undefined,
        resume: values.resume || undefined,
        experience: values.experience ? Number(values.experience) : undefined,
        skills: values.skills
          ? values.skills
              .split(",")
              .map((item) => item.trim())
              .filter(Boolean)
          : undefined,
        notes: values.notes || undefined,
      })
      toast.success("Candidate added to the pipeline")
      await onSaved()
      onOpenChange(false)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to add this application"))
    }
  }

  const openJobs = jobs.filter((job) => job.status !== "closed")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg" className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add candidate</DialogTitle>
          <DialogDescription>
            New people land in Applied. An existing email in this org is reused instead of duplicated.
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
            <Field data-invalid={!!form.formState.errors.jobId || undefined}>
              <FieldLabel htmlFor="apply-job" required>
                Job
              </FieldLabel>
              <NativeSelect id="apply-job" className="w-full min-w-0" {...form.register("jobId")}>
                <option value="">Select job</option>
                {openJobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title}
                  </option>
                ))}
              </NativeSelect>
              <FieldError>{form.formState.errors.jobId?.message}</FieldError>
            </Field>
            <Field>
              <FieldLabel htmlFor="apply-existing">Existing candidate</FieldLabel>
              <NativeSelect
                id="apply-existing"
                className="w-full min-w-0"
                {...form.register("candidateId")}
              >
                <option value="">New candidate</option>
                {candidatesQuery.data?.items.map((candidate) => (
                  <option key={candidate.id} value={candidate.id}>
                    {candidate.name} · {candidate.email}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            {existingId ? null : (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!form.formState.errors.name || undefined}>
                  <FieldLabel htmlFor="apply-name" required>
                    Name
                  </FieldLabel>
                  <Input id="apply-name" placeholder="Aarav Mehta" {...form.register("name")} />
                  <FieldError>{form.formState.errors.name?.message}</FieldError>
                </Field>
                <Field data-invalid={!!form.formState.errors.email || undefined}>
                  <FieldLabel htmlFor="apply-email" required>
                    Email
                  </FieldLabel>
                  <Input id="apply-email" type="email" placeholder="aarav.mehta@email.com" {...form.register("email")} />
                  <FieldError>{form.formState.errors.email?.message}</FieldError>
                </Field>
                  <Field data-invalid={!!form.formState.errors.phone || undefined}>
                  <FieldLabel htmlFor="apply-phone">Phone</FieldLabel>
                  <Input id="apply-phone" placeholder="+91 98765 43210" {...form.register("phone")} />
                  <FieldError>{form.formState.errors.phone?.message}</FieldError>
                </Field>
                <Field data-invalid={!!form.formState.errors.experience || undefined}>
                  <FieldLabel htmlFor="apply-exp">Experience (years)</FieldLabel>
                  <Input id="apply-exp" type="number" min={0} step="0.5" placeholder="5" {...form.register("experience")} />
                  <FieldError>{form.formState.errors.experience?.message}</FieldError>
                </Field>
                <Field className="sm:col-span-2" data-invalid={!!form.formState.errors.skills || undefined}>
                  <FieldLabel htmlFor="apply-skills">Skills</FieldLabel>
                  <Input
                    id="apply-skills"
                    placeholder="React, TypeScript, Node.js"
                    {...form.register("skills")}
                  />
                  <FieldError>{form.formState.errors.skills?.message}</FieldError>
                </Field>
                <Field className="sm:col-span-2" data-invalid={!!form.formState.errors.resume || undefined}>
                  <FieldLabel htmlFor="apply-resume">Resume URL</FieldLabel>
                  <Input id="apply-resume" placeholder="https://drive.google.com/..." {...form.register("resume")} />
                  <FieldError>{form.formState.errors.resume?.message}</FieldError>
                </Field>
              </div>
            )}
            <Field data-invalid={!!form.formState.errors.notes || undefined}>
              <FieldLabel htmlFor="apply-notes">Notes</FieldLabel>
              <Textarea id="apply-notes" rows={3} placeholder="How this person fits the role" {...form.register("notes")} />
              <FieldError>{form.formState.errors.notes?.message}</FieldError>
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Adding" : "Add to Applied"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

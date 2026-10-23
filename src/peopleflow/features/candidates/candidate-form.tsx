"use client"

import { useEffect, useState } from "react"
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
import { Card, CardContent } from "@hr/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import { Spinner } from "@hr/components/ui/spinner"
import { Textarea } from "@hr/components/ui/textarea"
import {
  CANDIDATE_SOURCE_LABELS,
  CANDIDATE_SOURCES,
  CANDIDATE_STATUS_LABELS,
  CANDIDATE_STATUSES,
} from "@hr/constants/candidates"
import { paths } from "@hr/constants/paths"
import { candidateFormSchema, type CandidateFormValues } from "@hr/features/candidates/schemas"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { useAppForm } from "@hr/lib/form"
import {
  candidateKeys,
  createConsultancyCandidate,
  getConsultancyCandidate,
  updateConsultancyCandidate,
  type CandidatePayload,
} from "@hr/services/candidates"
import { getErrorMessage } from "@hr/services/http"

function compact(value?: string) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

function linesToList(value?: string) {
  if (!value) return []
  return value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

function listToLines(value: string[]) {
  return value.join("\n")
}

export function CandidateForm({ candidateId }: { candidateId?: string }) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const isEdit = Boolean(candidateId)
  const [formError, setFormError] = useState<string | null>(null)

  const candidateQuery = useQuery({
    queryKey: candidateKeys.detail(candidateId ?? ""),
    queryFn: () => getConsultancyCandidate(candidateId!),
    enabled: isEdit,
  })

  const form = useAppForm(candidateFormSchema, {
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      resumeUrl: "",
      currentCompany: "",
      currentDesignation: "",
      totalExperience: 0,
      relevantExperience: 0,
      currentCTC: 0,
      expectedCTC: 0,
      noticePeriod: "",
      currentLocation: "",
      preferredLocations: "",
      skills: "",
      qualifications: "",
      source: "DIRECT",
      status: "NEW",
    },
  })

  useEffect(() => {
    if (!candidateQuery.data) {
      return
    }

    const candidate = candidateQuery.data
    form.reset({
      firstName: candidate.firstName,
      lastName: candidate.lastName,
      email: candidate.email,
      phone: candidate.phone,
      resumeUrl: candidate.resumeUrl,
      currentCompany: candidate.currentCompany,
      currentDesignation: candidate.currentDesignation,
      totalExperience: candidate.totalExperience,
      relevantExperience: candidate.relevantExperience,
      currentCTC: candidate.currentCTC,
      expectedCTC: candidate.expectedCTC,
      noticePeriod: candidate.noticePeriod,
      currentLocation: candidate.currentLocation,
      preferredLocations: listToLines(candidate.preferredLocations),
      skills: listToLines(candidate.skills),
      qualifications: listToLines(candidate.qualifications),
      source: candidate.source,
      status: candidate.status,
    })
  }, [candidateQuery.data, form])

  async function onSubmit(values: CandidateFormValues) {
    setFormError(null)
    const body: CandidatePayload = {
      firstName: values.firstName,
      lastName: values.lastName,
      email: values.email,
      phone: compact(values.phone),
      resumeUrl: compact(values.resumeUrl),
      currentCompany: compact(values.currentCompany),
      currentDesignation: compact(values.currentDesignation),
      totalExperience: values.totalExperience,
      relevantExperience: values.relevantExperience,
      currentCTC: values.currentCTC,
      expectedCTC: values.expectedCTC,
      noticePeriod: compact(values.noticePeriod),
      currentLocation: compact(values.currentLocation),
      preferredLocations: linesToList(values.preferredLocations),
      skills: linesToList(values.skills),
      qualifications: linesToList(values.qualifications),
      source: values.source,
      status: values.status,
    }

    try {
      if (isEdit && candidateId) {
        await updateConsultancyCandidate(candidateId, body)
        toast.success("Candidate updated")
      } else {
        await createConsultancyCandidate(body)
        toast.success("Candidate created")
      }
      await queryClient.invalidateQueries({ queryKey: candidateKeys.all })
      router.push(paths.candidates)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to save this candidate"))
    }
  }

  if (isEdit && candidateQuery.isLoading) {
    return (
      <PageContainer>
        <PageHeader title="Edit candidate" description="Update this talent profile." />
        <LoadingState label="Loading candidate" />
      </PageContainer>
    )
  }

  if (isEdit && candidateQuery.isError) {
    return (
      <PageContainer>
        <PageHeader title="Edit candidate" description="Update this talent profile." />
        <QueryErrorState
          message={getErrorMessage(candidateQuery.error, "Unable to load this candidate")}
          onRetry={() => candidateQuery.refetch()}
        />
      </PageContainer>
    )
  }

  const submitting = form.formState.isSubmitting
  const errors = form.formState.errors

  return (
    <PageContainer width="narrow">
      <PageHeader
        eyebrow="Recruitment consultancy"
        title={isEdit ? "Edit candidate" : "Add candidate"}
        description="Numbers are generated automatically. Email and phone must be unique in this organization."
      />

      <Card>
        <CardContent className="pt-6">
          <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit as never)} noValidate>
            {formError ? (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}

            <FieldGroup>
              <div className="grid gap-4 sm:grid-cols-2">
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

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!errors.email || undefined}>
                  <FieldLabel htmlFor="email" required>
                    Email
                  </FieldLabel>
                  <Input id="email" type="email" placeholder="aarav.mehta@email.com" {...form.register("email")} />
                  <FieldError errors={[errors.email]} />
                </Field>
                <Field data-invalid={!!errors.phone || undefined}>
                  <FieldLabel htmlFor="phone">Phone</FieldLabel>
                  <Input id="phone" placeholder="+91 98765 43210" {...form.register("phone")} />
                  <FieldError errors={[errors.phone]} />
                </Field>
              </div>

              <Field data-invalid={!!errors.resumeUrl || undefined}>
                <FieldLabel htmlFor="resumeUrl">Resume URL</FieldLabel>
                <Input id="resumeUrl" placeholder="https://drive.google.com/..." {...form.register("resumeUrl")} />
                <FieldError errors={[errors.resumeUrl]} />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!errors.currentCompany || undefined}>
                  <FieldLabel htmlFor="currentCompany">Current company</FieldLabel>
                  <Input id="currentCompany" placeholder="Infosys" {...form.register("currentCompany")} />
                  <FieldError errors={[errors.currentCompany]} />
                </Field>
                <Field data-invalid={!!errors.currentDesignation || undefined}>
                  <FieldLabel htmlFor="currentDesignation">Current designation</FieldLabel>
                  <Input
                    id="currentDesignation"
                    placeholder="Senior Software Engineer"
                    {...form.register("currentDesignation")}
                  />
                  <FieldError errors={[errors.currentDesignation]} />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="totalExperience">Total experience (years)</FieldLabel>
                  <Input
                    id="totalExperience"
                    type="number"
                    min="0"
                    step="0.1"
                    placeholder="5.5"
                    {...form.register("totalExperience")}
                  />
                </Field>
                <Field data-invalid={!!errors.relevantExperience || undefined}>
                  <FieldLabel htmlFor="relevantExperience">Relevant experience</FieldLabel>
                  <Input
                    id="relevantExperience"
                    type="number"
                    min="0"
                    step="0.1"
                    placeholder="4"
                    {...form.register("relevantExperience")}
                  />
                  <FieldError errors={[errors.relevantExperience]} />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Field>
                  <FieldLabel htmlFor="currentCTC">Current CTC</FieldLabel>
                  <Input
                    id="currentCTC"
                    type="number"
                    min="0"
                    placeholder="1200000"
                    {...form.register("currentCTC")}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="expectedCTC">Expected CTC</FieldLabel>
                  <Input
                    id="expectedCTC"
                    type="number"
                    min="0"
                    placeholder="1600000"
                    {...form.register("expectedCTC")}
                  />
                </Field>
                <Field data-invalid={!!errors.noticePeriod || undefined}>
                  <FieldLabel htmlFor="noticePeriod">Notice period</FieldLabel>
                  <Input id="noticePeriod" placeholder="30 days" {...form.register("noticePeriod")} />
                  <FieldError errors={[errors.noticePeriod]} />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!errors.currentLocation || undefined}>
                  <FieldLabel htmlFor="currentLocation">Current location</FieldLabel>
                  <Input id="currentLocation" placeholder="Pune" {...form.register("currentLocation")} />
                  <FieldError errors={[errors.currentLocation]} />
                </Field>
                <Field data-invalid={!!errors.preferredLocations || undefined}>
                  <FieldLabel htmlFor="preferredLocations">Preferred locations</FieldLabel>
                  <Textarea
                    id="preferredLocations"
                    placeholder="One city per line"
                    {...form.register("preferredLocations")}
                  />
                  <FieldError errors={[errors.preferredLocations]} />
                </Field>
              </div>

              <Field data-invalid={!!errors.skills || undefined}>
                <FieldLabel htmlFor="skills">Skills</FieldLabel>
                <Textarea id="skills" placeholder="One skill per line" {...form.register("skills")} />
                <FieldError errors={[errors.skills]} />
              </Field>
              <Field data-invalid={!!errors.qualifications || undefined}>
                <FieldLabel htmlFor="qualifications">Qualifications</FieldLabel>
                <Textarea
                  id="qualifications"
                  placeholder="One qualification per line"
                  {...form.register("qualifications")}
                />
                <FieldError errors={[errors.qualifications]} />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="source">Source</FieldLabel>
                  <NativeSelect id="source" className="w-full min-w-0" {...form.register("source")}>
                    {CANDIDATE_SOURCES.map((value) => (
                      <option key={value} value={value}>
                        {CANDIDATE_SOURCE_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field>
                  <FieldLabel htmlFor="status">Status</FieldLabel>
                  <NativeSelect id="status" className="w-full min-w-0" {...form.register("status")}>
                    {CANDIDATE_STATUSES.map((value) => (
                      <option key={value} value={value}>
                        {CANDIDATE_STATUS_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
              </div>
            </FieldGroup>

            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                nativeButton={false}
                render={<Link href={paths.candidates} />}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? <Spinner data-icon="inline-start" /> : null}
                {submitting ? "Saving" : isEdit ? "Save changes" : "Create candidate"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  )
}

"use client"

import { useState } from "react"
import { AlertCircle, CheckCircle2 } from "lucide-react"
import { Controller } from "react-hook-form"

import { Alert, AlertDescription } from "@hr/components/ui/alert"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@hr/components/ui/card"
import { Checkbox } from "@hr/components/ui/checkbox"
import { Field, FieldError, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import { Textarea } from "@hr/components/ui/textarea"
import { careerApplySchema, type CareerApplyValues } from "@hr/features/careers/schemas"
import { useAppForm } from "@hr/lib/form"
import { applyToPublicCareer } from "@hr/services/careers"
import { getErrorMessage } from "@hr/services/http"

const emptyValues: CareerApplyValues = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  currentCompany: "",
  currentDesignation: "",
  totalExperience: "0",
  relevantExperience: "0",
  currentCTC: "0",
  expectedCTC: "0",
  noticePeriod: "",
  currentLocation: "",
  preferredLocations: "",
  skills: "",
  qualifications: "",
  linkedInUrl: "",
  notes: "",
  consent: false,
}

function csv(value: string) {
  return value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

const CAREER_CONSENT_VERSION = "2026-11-v2"

function consentWording(companyName: string, position: string) {
  return `I consent to Zentroverse Global Private Limited collecting and using my application information and documents to assess me for the ${position || "advertised"} role at ${companyName || "the hiring company"}. I consent to Zentroverse sharing my profile with ${companyName || "the hiring company"} for this role and contacting me about this application. I have read the Privacy Policy and understand I can withdraw consent by emailing digital@zentroverse.com. This consent is limited to this application. Candidates are not required to pay any recruitment fee. Do not pay anyone claiming to guarantee selection or employment on Zentroverse's behalf.`
}

export function CareerApplyForm({ mandateId, companyName, position }: { mandateId: string; companyName: string; position: string }) {
  const [submittedNumber, setSubmittedNumber] = useState<string | null>(null)
  const [interviewLink, setInterviewLink] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const form = useAppForm(careerApplySchema, { defaultValues: emptyValues })
  const submitting = form.formState.isSubmitting

  async function onSubmit(values: CareerApplyValues) {
    setFormError(null)
    const payload = new FormData()
    payload.set("firstName", values.firstName)
    payload.set("lastName", values.lastName)
    payload.set("email", values.email)
    payload.set("phone", values.phone)
    payload.set("currentCompany", values.currentCompany)
    payload.set("currentDesignation", values.currentDesignation)
    payload.set("totalExperience", values.totalExperience || "0")
    payload.set("relevantExperience", values.relevantExperience || "0")
    payload.set("currentCTC", values.currentCTC || "0")
    payload.set("expectedCTC", values.expectedCTC || "0")
    payload.set("noticePeriod", values.noticePeriod)
    payload.set("currentLocation", values.currentLocation)
    payload.set("preferredLocations", values.preferredLocations)
    payload.set("skills", values.skills)
    payload.set("qualifications", values.qualifications)
    payload.set("linkedInUrl", values.linkedInUrl)
    payload.set("notes", values.notes)
    payload.set("consent", "true")
    payload.set("consentVersion", CAREER_CONSENT_VERSION)
    payload.set("consentStatement", consentWording(companyName, position))
    if (resumeFile) payload.set("file", resumeFile)

    try {
      const result = await applyToPublicCareer(mandateId, payload)
      setSubmittedNumber(result.applicationNumber)
      setInterviewLink(result.aiInterview?.interviewLink ?? null)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to submit this application"))
    }
  }

  if (submittedNumber) {
    return (
      <Card id="apply" className="rounded-2xl">
        <CardContent className="flex items-start gap-3 py-8">
          <CheckCircle2 className="mt-0.5 size-6 text-teal" />
          <div className="space-y-3">
            <div className="space-y-1">
              <p className="font-heading text-lg font-semibold">Application submitted</p>
              <p className="text-sm leading-6 text-muted-foreground">
                Thanks. Your application number is{" "}
                <span className="font-medium text-foreground">{submittedNumber}</span>.
              </p>
            </div>
            {interviewLink ? (
              <div className="bg-muted space-y-2 rounded-xl p-4">
                <p className="text-sm font-medium">Your AI interview is ready</p>
                <p className="text-muted-foreground text-sm leading-6">
                  Complete the AI assessment using the link below. An invitation has also been sent
                  to your email if configured.
                </p>
                <Button nativeButton={false} render={<a href={interviewLink} target="_blank" rel="noopener noreferrer" />}>
                  Start AI interview
                </Button>
                <p className="text-muted-foreground break-all text-xs">{interviewLink}</p>
              </div>
            ) : (
              <p className="text-sm leading-6 text-muted-foreground">
                Our team will review your profile and contact you with next steps.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card id="apply" className="rounded-2xl">
      <CardHeader>
        <CardTitle>Apply for this Job</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          {formError ? (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}

          <section className="space-y-3">
            <h3 className="font-heading text-sm font-semibold">Personal information</h3>
            <FieldGroup>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!form.formState.errors.firstName || undefined}>
                  <FieldLabel htmlFor="firstName" required>
                    First name
                  </FieldLabel>
                  <Input id="firstName" autoComplete="given-name" placeholder="Aarav" {...form.register("firstName")} />
                  <FieldError>{form.formState.errors.firstName?.message}</FieldError>
                </Field>
                <Field data-invalid={!!form.formState.errors.lastName || undefined}>
                  <FieldLabel htmlFor="lastName" required>
                    Last name
                  </FieldLabel>
                  <Input id="lastName" autoComplete="family-name" placeholder="Mehta" {...form.register("lastName")} />
                  <FieldError>{form.formState.errors.lastName?.message}</FieldError>
                </Field>
                <Field data-invalid={!!form.formState.errors.email || undefined}>
                  <FieldLabel htmlFor="email" required>
                    Email
                  </FieldLabel>
                  <Input id="email" type="email" autoComplete="email" placeholder="aarav.mehta@email.com" {...form.register("email")} />
                  <FieldError>{form.formState.errors.email?.message}</FieldError>
                </Field>
                <Field data-invalid={!!form.formState.errors.phone || undefined}>
                  <FieldLabel htmlFor="phone" required>
                    Phone
                  </FieldLabel>
                  <Input id="phone" autoComplete="tel" placeholder="+91 98765 43210" {...form.register("phone")} />
                  <FieldError>{form.formState.errors.phone?.message}</FieldError>
                </Field>
              </div>
            </FieldGroup>
          </section>

          <section className="space-y-3">
            <h3 className="font-heading text-sm font-semibold">Professional information</h3>
            <FieldGroup>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!form.formState.errors.currentCompany || undefined}>
                  <FieldLabel htmlFor="currentCompany">Current company</FieldLabel>
                  <Input id="currentCompany" placeholder="Infosys" {...form.register("currentCompany")} />
                  <FieldError>{form.formState.errors.currentCompany?.message}</FieldError>
                </Field>
                <Field data-invalid={!!form.formState.errors.currentDesignation || undefined}>
                  <FieldLabel htmlFor="currentDesignation">Current designation</FieldLabel>
                  <Input id="currentDesignation" placeholder="Software Engineer" {...form.register("currentDesignation")} />
                  <FieldError>{form.formState.errors.currentDesignation?.message}</FieldError>
                </Field>
                <Field data-invalid={!!form.formState.errors.totalExperience || undefined}>
                  <FieldLabel htmlFor="totalExperience">Total experience (years)</FieldLabel>
                  <Input id="totalExperience" type="number" min={0} step="0.5" placeholder="5" {...form.register("totalExperience")} />
                  <FieldError>{form.formState.errors.totalExperience?.message}</FieldError>
                </Field>
                <Field data-invalid={!!form.formState.errors.relevantExperience || undefined}>
                  <FieldLabel htmlFor="relevantExperience">Relevant experience (years)</FieldLabel>
                  <Input id="relevantExperience" type="number" min={0} step="0.5" placeholder="4" {...form.register("relevantExperience")} />
                  <FieldError>{form.formState.errors.relevantExperience?.message}</FieldError>
                </Field>
                <Field data-invalid={!!form.formState.errors.currentCTC || undefined}>
                  <FieldLabel htmlFor="currentCTC">Current CTC</FieldLabel>
                  <Input id="currentCTC" type="number" min={0} placeholder="1200000" {...form.register("currentCTC")} />
                  <FieldError>{form.formState.errors.currentCTC?.message}</FieldError>
                </Field>
                <Field data-invalid={!!form.formState.errors.expectedCTC || undefined}>
                  <FieldLabel htmlFor="expectedCTC">Expected CTC</FieldLabel>
                  <Input id="expectedCTC" type="number" min={0} placeholder="1600000" {...form.register("expectedCTC")} />
                  <FieldError>{form.formState.errors.expectedCTC?.message}</FieldError>
                </Field>
                <Field className="sm:col-span-2" data-invalid={!!form.formState.errors.noticePeriod || undefined}>
                  <FieldLabel htmlFor="noticePeriod">Notice period</FieldLabel>
                  <Input id="noticePeriod" placeholder="30 days" {...form.register("noticePeriod")} />
                  <FieldError>{form.formState.errors.noticePeriod?.message}</FieldError>
                </Field>
              </div>
            </FieldGroup>
          </section>

          <section className="space-y-3">
            <h3 className="font-heading text-sm font-semibold">Location</h3>
            <FieldGroup>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!form.formState.errors.currentLocation || undefined}>
                  <FieldLabel htmlFor="currentLocation">Current location</FieldLabel>
                  <Input id="currentLocation" placeholder="Pune" {...form.register("currentLocation")} />
                  <FieldError>{form.formState.errors.currentLocation?.message}</FieldError>
                </Field>
                <Field data-invalid={!!form.formState.errors.preferredLocations || undefined}>
                  <FieldLabel htmlFor="preferredLocations">Preferred location</FieldLabel>
                  <Input id="preferredLocations" placeholder="Pune, Bangalore" {...form.register("preferredLocations")} />
                  <FieldError>{form.formState.errors.preferredLocations?.message}</FieldError>
                </Field>
              </div>
            </FieldGroup>
          </section>

          <section className="space-y-3">
            <h3 className="font-heading text-sm font-semibold">Professional profile</h3>
            <FieldGroup>
              <Field data-invalid={!!form.formState.errors.skills || undefined}>
                <FieldLabel htmlFor="skills">Skills</FieldLabel>
                <Input id="skills" placeholder="React, TypeScript, Node.js" {...form.register("skills")} />
                <FieldError>{form.formState.errors.skills?.message}</FieldError>
              </Field>
              <Field data-invalid={!!form.formState.errors.qualifications || undefined}>
                <FieldLabel htmlFor="qualifications">Qualifications</FieldLabel>
                <Input id="qualifications" placeholder="B.E., MBA" {...form.register("qualifications")} />
                <FieldError>{form.formState.errors.qualifications?.message}</FieldError>
              </Field>
              <Field data-invalid={!!form.formState.errors.linkedInUrl || undefined}>
                <FieldLabel htmlFor="linkedInUrl">LinkedIn profile</FieldLabel>
                <Input id="linkedInUrl" placeholder="https://linkedin.com/in/aarav-mehta" {...form.register("linkedInUrl")} />
                <FieldError>{form.formState.errors.linkedInUrl?.message}</FieldError>
              </Field>
              <Field data-invalid={!!form.formState.errors.notes || undefined}>
                <FieldLabel htmlFor="notes">Cover note</FieldLabel>
                <Textarea id="notes" rows={4} placeholder="Why are you a fit for this role?" {...form.register("notes")} />
                <FieldError>{form.formState.errors.notes?.message}</FieldError>
              </Field>
            </FieldGroup>
          </section>

          <section className="space-y-3">
            <h3 className="font-heading text-sm font-semibold">Documents</h3>
            <Field>
              <FieldLabel htmlFor="resume">Resume</FieldLabel>
              <Input
                id="resume"
                type="file"
                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                onChange={(event) => setResumeFile(event.target.files?.[0] ?? null)}
              />
            </Field>
          </section>

          <Field data-invalid={!!form.formState.errors.consent || undefined}>
            <label className="flex items-start gap-2 text-sm leading-6">
              <Controller
                control={form.control}
                name="consent"
                render={({ field }) => (
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={(checked) => field.onChange(Boolean(checked))}
                  />
                )}
              />
              <span>
                {consentWording(companyName, position)}{" "}
                <a href="https://zentroverse.com/privacy-policy" target="_blank" rel="noopener noreferrer" className="underline">View Privacy Policy</a>
                <span className="text-destructive" aria-hidden="true">
                  {" "}
                  *
                </span>
              </span>
            </label>
            <FieldError>{form.formState.errors.consent?.message}</FieldError>
          </Field>

          <Button type="submit" className="w-full sm:w-auto" disabled={submitting}>
            {submitting ? "Submitting" : "Submit application"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

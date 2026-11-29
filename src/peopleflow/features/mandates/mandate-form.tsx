"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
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
import { Checkbox } from "@hr/components/ui/checkbox"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import { Spinner } from "@hr/components/ui/spinner"
import { Textarea } from "@hr/components/ui/textarea"
import { EMPLOYMENT_TYPE_LABELS, EMPLOYMENT_TYPES } from "@hr/constants/employees"
import {
  MANDATE_FEE_TYPE_LABELS,
  MANDATE_FEE_TYPES,
  MANDATE_PRIORITIES,
  MANDATE_PRIORITY_LABELS,
  MANDATE_STATUS_LABELS,
  MANDATE_STATUSES,
  MANDATE_WORK_MODE_LABELS,
  MANDATE_WORK_MODES,
} from "@hr/constants/mandates"
import { paths } from "@hr/constants/paths"
import { mandateFormSchema, type MandateFormValues } from "@hr/features/mandates/schemas"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { applyApiFieldErrors, useAppForm } from "@hr/lib/form"
import { agreementKeys, listAgreements } from "@hr/services/agreements"
import { clientKeys, listClients } from "@hr/services/clients"
import { getErrorMessage } from "@hr/services/http"
import {
  createMandate,
  getMandate,
  mandateKeys,
  updateMandate,
  type MandatePayload,
} from "@hr/services/mandates"
import { listMembers, organizationKeys } from "@hr/services/organization"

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

export function MandateForm({ mandateId }: { mandateId?: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const isEdit = Boolean(mandateId)
  const [formError, setFormError] = useState<string | null>(null)
  const skipAgreementPrefill = useRef(isEdit)

  const form = useAppForm(mandateFormSchema, {
    defaultValues: {
      clientId: searchParams.get("clientId") ?? "",
      agreementId: searchParams.get("agreementId") ?? "",
      clientApprovalName: "",
      clientApprovalTitle: "",
      clientApprovalEmail: "",
      clientApprovalDate: "",
      clientApprovalEvidenceUrl: "",
      clientApprovalTypedName: "",
      clientApprovalConfirmed: false,
      position: "",
      department: "",
      employmentType: "full_time",
      vacancies: 1,
      location: "",
      workMode: "ONSITE",
      reportingTo: "",
      experienceMin: 0,
      experienceMax: 0,
      salaryMin: 0,
      salaryMax: 0,
      salaryCurrency: "INR",
      fixedPercent: null,
      variablePercent: null,
      teamSize: "",
      travelRequirement: "",
      workingDaysHours: "",
      qualifications: "",
      skills: "",
      mustHaveSkills: "",
      preferredSkills: "",
      responsibilities: "",
      criticalRequirements: "",
      interviewProcess: "",
      assignedRecruiters: [],
      recruitmentFee: 0,
      feeType: "PERCENTAGE",
      replacementPeriodDays: 90,
      paymentTermsDays: 15,
      targetJoiningDate: "",
      exclusivity: false,
      priority: "MEDIUM",
      status: "DRAFT",
      isPublic: false,
    },
  })

  const clientId = form.watch("clientId")
  const agreementId = form.watch("agreementId")

  const mandateQuery = useQuery({
    queryKey: mandateKeys.detail(mandateId ?? ""),
    queryFn: () => getMandate(mandateId!),
    enabled: isEdit,
  })

  const clientsQuery = useQuery({
    queryKey: clientKeys.list({ limit: 50 }),
    queryFn: () => listClients({ limit: 50 }),
  })

  const agreementsQuery = useQuery({
    queryKey: agreementKeys.list({ clientId, limit: 50 }),
    queryFn: () => listAgreements({ clientId, limit: 50 }),
    enabled: Boolean(clientId),
  })

  const membersQuery = useQuery({
    queryKey: organizationKeys.members,
    queryFn: listMembers,
  })

  useEffect(() => {
    if (!mandateQuery.data) {
      return
    }

    const mandate = mandateQuery.data
    form.reset({
      clientId: mandate.clientId,
      agreementId: mandate.agreementId,
      clientApprovalName: mandate.clientApproval?.name ?? "",
      clientApprovalTitle: mandate.clientApproval?.title ?? "",
      clientApprovalEmail: mandate.clientApproval?.email ?? "",
      clientApprovalDate: mandate.clientApproval?.approvedAt ?? "",
      clientApprovalEvidenceUrl: mandate.clientApproval?.evidenceUrl ?? "",
      clientApprovalTypedName: mandate.clientApproval?.typedName ?? "",
      clientApprovalConfirmed: Boolean(mandate.clientApproval?.consentConfirmed),
      position: mandate.position,
      department: mandate.department,
      employmentType: EMPLOYMENT_TYPES.includes(mandate.employmentType as never)
        ? (mandate.employmentType as (typeof EMPLOYMENT_TYPES)[number])
        : "full_time",
      vacancies: mandate.vacancies,
      location: mandate.location,
      workMode: mandate.workMode,
      reportingTo: mandate.reportingTo,
      experienceMin: mandate.experience.minimum,
      experienceMax: mandate.experience.maximum,
      salaryMin: mandate.salary.minimum,
      salaryMax: mandate.salary.maximum,
      salaryCurrency: mandate.salary.currency || "INR",
      fixedPercent: mandate.salary.fixedPercent ?? null,
      variablePercent: mandate.salary.variablePercent ?? null,
      teamSize: mandate.teamSize ?? "",
      travelRequirement: mandate.travelRequirement ?? "",
      workingDaysHours: mandate.workingDaysHours ?? "",
      qualifications: listToLines(mandate.qualifications),
      skills: listToLines(mandate.skills),
      mustHaveSkills: listToLines(mandate.mustHaveSkills ?? []),
      preferredSkills: listToLines(mandate.preferredSkills ?? []),
      responsibilities: listToLines(mandate.responsibilities),
      criticalRequirements: listToLines(mandate.criticalRequirements),
      interviewProcess: listToLines(mandate.interviewProcess),
      assignedRecruiters: mandate.assignedRecruiters.map((user) => user.id),
      recruitmentFee: mandate.recruitmentFee,
      feeType: mandate.feeType,
      replacementPeriodDays: mandate.replacementPeriodDays,
      paymentTermsDays: mandate.paymentTermsDays ?? 15,
      targetJoiningDate: mandate.targetJoiningDate || "",
      exclusivity: Boolean(mandate.exclusivity),
      priority: mandate.priority,
      status: mandate.status,
      isPublic: mandate.isPublic,
    })
  }, [form, mandateQuery.data])

  useEffect(() => {
    const agreements = agreementsQuery.data?.items ?? []
    if (agreementId && !agreements.some((item) => item.id === agreementId) && !isEdit) {
      form.setValue("agreementId", "")
    }
  }, [agreementId, agreementsQuery.data, form, isEdit])

  useEffect(() => {
    if (skipAgreementPrefill.current) {
      skipAgreementPrefill.current = false
      return
    }

    const agreement = (agreementsQuery.data?.items ?? []).find((item) => item.id === agreementId)
    if (!agreement) {
      return
    }

    form.setValue("recruitmentFee", agreement.commercialTerms.recruitmentFee)
    form.setValue("feeType", agreement.commercialTerms.feeType)
    form.setValue("replacementPeriodDays", agreement.replacementPeriodDays)
  }, [agreementId, agreementsQuery.data, form])

  async function onSubmit(values: MandateFormValues) {
    setFormError(null)
    const body: MandatePayload = {
      clientId: values.clientId,
      agreementId: values.agreementId,
      clientApproval: {
        name: compact(values.clientApprovalName),
        title: compact(values.clientApprovalTitle),
        email: compact(values.clientApprovalEmail),
        approvedAt: compact(values.clientApprovalDate),
        evidenceUrl: compact(values.clientApprovalEvidenceUrl),
        typedName: compact(values.clientApprovalTypedName),
        consentConfirmed: values.clientApprovalConfirmed,
      },
      position: values.position,
      department: compact(values.department),
      employmentType: values.employmentType,
      vacancies: values.vacancies,
      location: compact(values.location),
      workMode: values.workMode,
      reportingTo: compact(values.reportingTo),
      experience: { minimum: values.experienceMin, maximum: values.experienceMax },
      salary: {
        minimum: values.salaryMin,
        maximum: values.salaryMax,
        currency: values.salaryCurrency || "INR",
        fixedPercent: values.fixedPercent,
        variablePercent: values.variablePercent,
      },
      teamSize: compact(values.teamSize),
      travelRequirement: compact(values.travelRequirement),
      workingDaysHours: compact(values.workingDaysHours),
      qualifications: linesToList(values.qualifications),
      skills: linesToList(values.skills),
      mustHaveSkills: linesToList(values.mustHaveSkills),
      preferredSkills: linesToList(values.preferredSkills),
      responsibilities: linesToList(values.responsibilities),
      criticalRequirements: linesToList(values.criticalRequirements),
      interviewProcess: linesToList(values.interviewProcess),
      assignedRecruiters: values.assignedRecruiters ?? [],
      recruitmentFee: values.recruitmentFee,
      feeType: values.feeType,
      replacementPeriodDays: values.replacementPeriodDays,
      paymentTermsDays: values.paymentTermsDays,
      targetJoiningDate: compact(values.targetJoiningDate),
      exclusivity: values.exclusivity,
      priority: values.priority,
      status: values.status,
      isPublic: values.isPublic,
    }

    try {
      if (isEdit && mandateId) {
        await updateMandate(mandateId, body)
        toast.success("Mandate updated")
      } else {
        await createMandate(body)
        toast.success("Mandate created")
      }
      await queryClient.invalidateQueries({ queryKey: mandateKeys.all })
      router.push(paths.mandates)
    } catch (error) {
      applyApiFieldErrors(error, form.setError)
      setFormError(getErrorMessage(error, "Unable to save this mandate"))
    }
  }

  if (isEdit && mandateQuery.isLoading) {
    return (
      <PageContainer>
        <PageHeader title="Edit mandate" description="Update this hiring brief." />
        <LoadingState label="Loading mandate" />
      </PageContainer>
    )
  }

  if (isEdit && mandateQuery.isError) {
    return (
      <PageContainer>
        <PageHeader title="Edit mandate" description="Update this hiring brief." />
        <QueryErrorState
          message={getErrorMessage(mandateQuery.error, "Unable to load this mandate")}
          onRetry={() => mandateQuery.refetch()}
        />
      </PageContainer>
    )
  }

  const submitting = form.formState.isSubmitting
  const errors = form.formState.errors
  const recruiters = form.watch("assignedRecruiters") ?? []

  return (
    <PageContainer width="narrow">
      <PageHeader
        eyebrow="Recruitment consultancy"
        title={isEdit ? "Edit mandate" : "Add mandate"}
        description="Mandate numbers are generated automatically as RM-YYYY-0001."
      />

      <Card>
        <CardContent className="pt-6">
          <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)} noValidate>
            {formError ? (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}

            <FieldGroup>
              <section className="space-y-4 rounded-xl border p-4">
                <div>
                  <h3 className="text-sm font-semibold">Client mandate approval</h3>
                  <p className="text-sm text-muted-foreground">Required before this mandate can be approved or opened for sourcing. Keep a link to the signed brief or written client authorization.</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field data-invalid={!!errors.clientApprovalName || undefined}><FieldLabel htmlFor="clientApprovalName">Client approver name</FieldLabel><Input id="clientApprovalName" {...form.register("clientApprovalName")} /><FieldError errors={[errors.clientApprovalName]} /></Field>
                  <Field><FieldLabel htmlFor="clientApprovalTitle">Client approver title</FieldLabel><Input id="clientApprovalTitle" {...form.register("clientApprovalTitle")} /></Field>
                  <Field data-invalid={!!errors.clientApprovalEmail || undefined}><FieldLabel htmlFor="clientApprovalEmail">Client approver email</FieldLabel><Input id="clientApprovalEmail" type="email" {...form.register("clientApprovalEmail")} /><FieldError errors={[errors.clientApprovalEmail]} /></Field>
                  <Field data-invalid={!!errors.clientApprovalDate || undefined}><FieldLabel htmlFor="clientApprovalDate">Client approval date</FieldLabel><Input id="clientApprovalDate" type="date" {...form.register("clientApprovalDate")} /><FieldError errors={[errors.clientApprovalDate]} /></Field>
                  <Field data-invalid={!!errors.clientApprovalEvidenceUrl || undefined} className="sm:col-span-2"><FieldLabel htmlFor="clientApprovalEvidenceUrl">Signed approval / written authorization URL</FieldLabel><Input id="clientApprovalEvidenceUrl" type="url" placeholder="https://..." {...form.register("clientApprovalEvidenceUrl")} /><FieldError errors={[errors.clientApprovalEvidenceUrl]} /></Field>
                  <Field data-invalid={!!errors.clientApprovalTypedName || undefined}><FieldLabel htmlFor="clientApprovalTypedName">Recorded client signature</FieldLabel><Input id="clientApprovalTypedName" placeholder="Type the approver's full name" {...form.register("clientApprovalTypedName")} /><FieldError errors={[errors.clientApprovalTypedName]} /></Field>
                </div>
                <Field data-invalid={!!errors.clientApprovalConfirmed || undefined}>
                  <label className="flex items-start gap-2 text-sm"><Controller control={form.control} name="clientApprovalConfirmed" render={({ field }) => <Checkbox checked={field.value} onCheckedChange={(checked) => field.onChange(Boolean(checked))} />} /> I confirm the client approved this role and its stated compensation and working conditions.</label>
                  <FieldError errors={[errors.clientApprovalConfirmed]} />
                </Field>
              </section>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!errors.clientId || undefined}>
                  <FieldLabel htmlFor="clientId" required>
                    Client
                  </FieldLabel>
                  <NativeSelect id="clientId" className="w-full min-w-0" {...form.register("clientId")}>
                    <option value="">Select a client</option>
                    {(clientsQuery.data?.items ?? []).map((client) => (
                      <option key={client.id} value={client.id}>
                        {client.companyName}
                      </option>
                    ))}
                  </NativeSelect>
                  <FieldError errors={[errors.clientId]} />
                </Field>
                <Field data-invalid={!!errors.agreementId || undefined}>
                  <FieldLabel htmlFor="agreementId" required>
                    Agreement
                  </FieldLabel>
                  <NativeSelect
                    id="agreementId"
                    className="w-full min-w-0"
                    disabled={!clientId}
                    {...form.register("agreementId")}
                  >
                    <option value="">Select an agreement</option>
                    {(agreementsQuery.data?.items ?? []).map((agreement) => (
                      <option key={agreement.id} value={agreement.id}>
                        {agreement.agreementNumber} · {agreement.statusLabel}
                      </option>
                    ))}
                  </NativeSelect>
                  <FieldError errors={[errors.agreementId]} />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field><FieldLabel htmlFor="fixedPercent">Fixed compensation %</FieldLabel><Input id="fixedPercent" type="number" min="0" max="100" {...form.register("fixedPercent", { setValueAs: (v) => v === "" ? null : Number(v) })} /></Field>
                <Field><FieldLabel htmlFor="variablePercent">Variable compensation %</FieldLabel><Input id="variablePercent" type="number" min="0" max="100" {...form.register("variablePercent", { setValueAs: (v) => v === "" ? null : Number(v) })} /></Field>
                <Field><FieldLabel htmlFor="teamSize">Team size</FieldLabel><Input id="teamSize" {...form.register("teamSize")} /></Field>
                <Field><FieldLabel htmlFor="travelRequirement">Travel requirement</FieldLabel><Input id="travelRequirement" {...form.register("travelRequirement")} /></Field>
                <Field><FieldLabel htmlFor="workingDaysHours">Working days and hours</FieldLabel><Input id="workingDaysHours" {...form.register("workingDaysHours")} /></Field>
              </div>

              <Field data-invalid={!!errors.position || undefined}>
                <FieldLabel htmlFor="position" required>
                  Position
                </FieldLabel>
                <Input id="position" placeholder="Senior React Engineer" {...form.register("position")} />
                <FieldError errors={[errors.position]} />
              </Field>

              <div className="grid gap-4 sm:grid-cols-3">
                <Field data-invalid={!!errors.department || undefined}>
                  <FieldLabel htmlFor="department">Department</FieldLabel>
                  <Input id="department" placeholder="Engineering" {...form.register("department")} />
                  <FieldError errors={[errors.department]} />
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
                <Field>
                  <FieldLabel htmlFor="vacancies">Vacancies</FieldLabel>
                  <Input id="vacancies" type="number" min="1" {...form.register("vacancies")} />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Field data-invalid={!!errors.location || undefined}>
                  <FieldLabel htmlFor="location">Location</FieldLabel>
                  <Input id="location" placeholder="Bengaluru / Hybrid" {...form.register("location")} />
                  <FieldError errors={[errors.location]} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="workMode">Work mode</FieldLabel>
                  <NativeSelect id="workMode" className="w-full min-w-0" {...form.register("workMode")}>
                    {MANDATE_WORK_MODES.map((value) => (
                      <option key={value} value={value}>
                        {MANDATE_WORK_MODE_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field data-invalid={!!errors.reportingTo || undefined}>
                  <FieldLabel htmlFor="reportingTo">Reporting to</FieldLabel>
                  <Input id="reportingTo" placeholder="Engineering Manager" {...form.register("reportingTo")} />
                  <FieldError errors={[errors.reportingTo]} />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!errors.experienceMax || undefined}>
                  <FieldLabel>Experience (years)</FieldLabel>
                  <div className="grid grid-cols-2 gap-2">
                    <Input type="number" min="0" step="0.5" {...form.register("experienceMin")} />
                    <Input type="number" min="0" step="0.5" {...form.register("experienceMax")} />
                  </div>
                  <FieldError errors={[errors.experienceMax]} />
                </Field>
                <Field data-invalid={!!errors.salaryMax || undefined}>
                  <FieldLabel>Salary range</FieldLabel>
                  <div className="grid grid-cols-3 gap-2">
                    <Input type="number" min="0" {...form.register("salaryMin")} />
                    <Input type="number" min="0" {...form.register("salaryMax")} />
                    <Input {...form.register("salaryCurrency")} />
                  </div>
                  <FieldError errors={[errors.salaryMax]} />
                </Field>
              </div>

              <Field data-invalid={!!errors.qualifications || undefined}>
                <FieldLabel htmlFor="qualifications">Qualifications</FieldLabel>
                <Textarea
                  id="qualifications"
                  placeholder="One per line"
                  {...form.register("qualifications")}
                />
                <FieldError errors={[errors.qualifications]} />
              </Field>
              <Field data-invalid={!!errors.skills || undefined}>
                <FieldLabel htmlFor="skills">Skills (legacy)</FieldLabel>
                <Textarea id="skills" placeholder="One per line" {...form.register("skills")} />
                <FieldError errors={[errors.skills]} />
              </Field>
              <Field>
                <FieldLabel htmlFor="mustHaveSkills">Must-have skills</FieldLabel>
                <Textarea
                  id="mustHaveSkills"
                  placeholder="One per line"
                  {...form.register("mustHaveSkills")}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="preferredSkills">Preferred skills</FieldLabel>
                <Textarea
                  id="preferredSkills"
                  placeholder="One per line"
                  {...form.register("preferredSkills")}
                />
              </Field>
              <Field data-invalid={!!errors.responsibilities || undefined}>
                <FieldLabel htmlFor="responsibilities">Responsibilities</FieldLabel>
                <Textarea
                  id="responsibilities"
                  placeholder="One per line"
                  {...form.register("responsibilities")}
                />
                <FieldError errors={[errors.responsibilities]} />
              </Field>
              <Field data-invalid={!!errors.criticalRequirements || undefined}>
                <FieldLabel htmlFor="criticalRequirements">Critical requirements</FieldLabel>
                <Textarea
                  id="criticalRequirements"
                  placeholder="One per line"
                  {...form.register("criticalRequirements")}
                />
                <FieldError errors={[errors.criticalRequirements]} />
              </Field>
              <Field data-invalid={!!errors.interviewProcess || undefined}>
                <FieldLabel htmlFor="interviewProcess">Interview process</FieldLabel>
                <Textarea
                  id="interviewProcess"
                  placeholder="One per line"
                  {...form.register("interviewProcess")}
                />
                <FieldError errors={[errors.interviewProcess]} />
              </Field>

              <Field data-invalid={!!errors.assignedRecruiters || undefined}>
                <FieldLabel>Assigned recruiters</FieldLabel>
                <div className="grid gap-2 sm:grid-cols-2">
                  {(membersQuery.data ?? []).map((member) => (
                    <label key={member.id} className="flex items-center gap-2 text-sm">
                      <Checkbox
                        checked={recruiters.includes(member.id)}
                        onCheckedChange={(checked) => {
                          const next = checked
                            ? [...recruiters, member.id]
                            : recruiters.filter((id) => id !== member.id)
                          form.setValue("assignedRecruiters", next, { shouldValidate: true })
                        }}
                      />
                      {member.name}
                    </label>
                  ))}
                </div>
                <FieldError errors={[errors.assignedRecruiters]} />
              </Field>

              <div className="grid gap-4 sm:grid-cols-3">
                <Field>
                  <FieldLabel htmlFor="feeType">Fee type</FieldLabel>
                  <NativeSelect id="feeType" className="w-full min-w-0" {...form.register("feeType")}>
                    {MANDATE_FEE_TYPES.map((value) => (
                      <option key={value} value={value}>
                        {MANDATE_FEE_TYPE_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field data-invalid={!!errors.recruitmentFee || undefined}>
                  <FieldLabel htmlFor="recruitmentFee">Recruitment fee</FieldLabel>
                  <Input
                    id="recruitmentFee"
                    type="number"
                    min="0"
                    step="0.01"
                    {...form.register("recruitmentFee")}
                  />
                  <FieldError errors={[errors.recruitmentFee]} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="replacementPeriodDays">Replacement (days)</FieldLabel>
                  <Input
                    id="replacementPeriodDays"
                    type="number"
                    min="0"
                    {...form.register("replacementPeriodDays")}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="paymentTermsDays">Payment terms (days)</FieldLabel>
                  <Input
                    id="paymentTermsDays"
                    type="number"
                    min="0"
                    {...form.register("paymentTermsDays")}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="targetJoiningDate">Target joining date</FieldLabel>
                  <Input id="targetJoiningDate" type="date" {...form.register("targetJoiningDate")} />
                </Field>
              </div>

              <Field orientation="horizontal">
                <Controller
                  control={form.control}
                  name="exclusivity"
                  render={({ field }) => (
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(checked) => field.onChange(Boolean(checked))}
                    />
                  )}
                />
                <FieldLabel>Exclusive mandate</FieldLabel>
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="priority">Priority</FieldLabel>
                  <NativeSelect id="priority" className="w-full min-w-0" {...form.register("priority")}>
                    {MANDATE_PRIORITIES.map((value) => (
                      <option key={value} value={value}>
                        {MANDATE_PRIORITY_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field>
                  <FieldLabel htmlFor="status">Status</FieldLabel>
                  <NativeSelect id="status" className="w-full min-w-0" {...form.register("status")}>
                    {MANDATE_STATUSES.map((value) => (
                      <option key={value} value={value}>
                        {MANDATE_STATUS_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                  <FieldDescription>
                    Open is required before a role can appear on the career page.
                  </FieldDescription>
                </Field>
              </div>
              <Field>
                <label className="flex items-start gap-2 text-sm leading-6">
                  <Controller
                    control={form.control}
                    name="isPublic"
                    render={({ field }) => (
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={(checked) => field.onChange(Boolean(checked))}
                      />
                    )}
                  />
                  <span>
                    Publish to Career Page. Only Open mandates with this enabled are listed at
                    /careers.
                  </span>
                </label>
              </Field>
            </FieldGroup>

            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                nativeButton={false}
                render={<Link href={paths.mandates} />}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? <Spinner data-icon="inline-start" /> : null}
                {submitting ? "Saving" : isEdit ? "Save changes" : "Create mandate"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  )
}

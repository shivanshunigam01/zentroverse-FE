"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeft, Briefcase, MapPin, Wallet } from "lucide-react"

import { LoadingState } from "@hr/components/shared/loading-state"
import { Badge } from "@hr/components/ui/badge"
import { Button } from "@hr/components/ui/button"
import { CareerApplyForm } from "@hr/features/careers/career-apply-form"
import {
  employmentLabel,
  experienceLabel,
  salaryLabel,
} from "@hr/features/careers/format"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { paths } from "@hr/constants/paths"
import { careerKeys, getPublicCareer } from "@hr/services/careers"
import { getErrorMessage } from "@hr/services/http"

function ListSection({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null
  return (
    <section className="space-y-2">
      <h2 className="font-heading text-lg font-semibold">{title}</h2>
      <ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-muted-foreground">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  )
}

export function CareerJobPage({ mandateId }: { mandateId: string }) {
  const query = useQuery({
    queryKey: careerKeys.job(mandateId),
    queryFn: () => getPublicCareer(mandateId),
  })
  const job = query.data

  if (query.isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <LoadingState label="Loading role" description="Fetching job details." />
      </div>
    )
  }

  if (query.isError || !job) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <QueryErrorState
          title="Role not found"
          message={getErrorMessage(query.error, "This job is not accepting applications")}
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
      <Link href={paths.careers} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" />
        All roles
      </Link>

      <div className="rounded-3xl bg-navy px-6 py-8 text-white sm:px-8">
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">{employmentLabel(job.employmentType)}</Badge>
          <Badge variant="outline" className="border-white/20 text-white">
            {job.workModeLabel}
          </Badge>
        </div>
        <h1 className="mt-4 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">{job.position}</h1>
        <p className="mt-2 text-white/75">
          {[job.companyName, job.department].filter(Boolean).join(" · ") || "PeopleFlow"}
        </p>
        <div className="mt-5 flex flex-wrap gap-4 text-sm text-white/80">
          <span className="inline-flex items-center gap-2">
            <MapPin className="size-4 text-teal" />
            {job.location || "Location flexible"}
          </span>
          <span className="inline-flex items-center gap-2">
            <Briefcase className="size-4 text-violet" />
            {experienceLabel(job.experience.minimum, job.experience.maximum)}
          </span>
          <span className="inline-flex items-center gap-2">
            <Wallet className="size-4" />
            {salaryLabel(job.salary.minimum, job.salary.maximum, job.salary.currency)}
          </span>
        </div>
        <Button nativeButton={false} className="mt-6 bg-violet hover:bg-violet/90" render={<a href="#apply" />}>
          Apply for this Job
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6 rounded-2xl bg-card p-6 shadow-[var(--shadow-card)] ring-1 ring-border">
          <ListSection title="Responsibilities" items={job.responsibilities} />
          <ListSection title="Required skills" items={job.skills} />
          <ListSection title="Qualifications" items={job.qualifications} />
          <ListSection title="Critical requirements" items={job.criticalRequirements} />
          <ListSection title="Interview process" items={job.interviewProcess} />
        </div>
        <CareerApplyForm mandateId={mandateId} companyName={job.companyName} position={job.position} />
      </div>
    </div>
  )
}

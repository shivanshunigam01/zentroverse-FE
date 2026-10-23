"use client"

import Link from "next/link"
import { ArrowRight, Briefcase, MapPin, Wallet } from "lucide-react"

import { Badge } from "@hr/components/ui/badge"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@hr/components/ui/card"
import { careerJobPath } from "@hr/constants/paths"
import {
  employmentLabel,
  experienceLabel,
  salaryLabel,
} from "@hr/features/careers/format"
import type { PublicCareerJob } from "@hr/types/careers"

export function CareerJobCard({ job }: { job: PublicCareerJob }) {
  return (
    <Card className="h-full rounded-2xl border-border/70 shadow-[var(--shadow-card)]">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="brand">{job.workModeLabel}</Badge>
          <Badge variant="secondary">{employmentLabel(job.employmentType)}</Badge>
        </div>
        <CardTitle className="font-heading text-xl">{job.position}</CardTitle>
        <p className="text-sm text-muted-foreground">
          {[job.companyName, job.department].filter(Boolean).join(" · ") || "PeopleFlow hiring"}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2 text-sm text-muted-foreground">
          <p className="inline-flex items-center gap-2">
            <MapPin className="size-4 text-teal" />
            {job.location || "Location flexible"}
          </p>
          <p className="inline-flex items-center gap-2">
            <Briefcase className="size-4 text-violet" />
            {experienceLabel(job.experience.minimum, job.experience.maximum)}
          </p>
          <p className="inline-flex items-center gap-2">
            <Wallet className="size-4 text-primary" />
            {salaryLabel(job.salary.minimum, job.salary.maximum, job.salary.currency)}
          </p>
        </div>
        {job.skills.length ? (
          <div className="flex flex-wrap gap-1.5">
            {job.skills.slice(0, 6).map((skill) => (
              <Badge key={skill} variant="outline">
                {skill}
              </Badge>
            ))}
          </div>
        ) : null}
        {job.postedLabel ? (
          <p className="text-xs text-muted-foreground">Posted {job.postedLabel}</p>
        ) : null}
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2">
        <Button nativeButton={false} variant="outline" render={<Link href={careerJobPath(job.id)} />}>
          View Details
        </Button>
        <Button nativeButton={false} render={<Link href={`${careerJobPath(job.id)}#apply`} />}>
          Apply Now
          <ArrowRight />
        </Button>
      </CardFooter>
    </Card>
  )
}

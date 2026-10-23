"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { ChevronDown, MapPin, Search } from "lucide-react"

import { EmptyState } from "@hr/components/shared/empty-state"
import { LoadingSkeleton } from "@hr/components/shared/loading-state"
import { Button } from "@hr/components/ui/button"
import { Input } from "@hr/components/ui/input"
import { paths } from "@hr/constants/paths"
import { EMPLOYMENT_TYPE_LABELS, EMPLOYMENT_TYPES } from "@hr/constants/employees"
import { MANDATE_WORK_MODE_LABELS, MANDATE_WORK_MODES } from "@hr/constants/mandates"
import { CareerJobCard } from "@hr/features/careers/career-job-card"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { cn } from "@hr/lib/utils"
import { careerKeys, listPublicCareers } from "@hr/services/careers"
import { getErrorMessage } from "@hr/services/http"

const searchFieldClassName =
  "h-11 border-0 bg-transparent text-navy-dark shadow-none hover:border-transparent focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-navy/15 dark:bg-transparent dark:hover:border-transparent placeholder:text-navy/45 md:text-sm"

export function CareersPage() {
  const [search, setSearch] = useState("")
  const [location, setLocation] = useState("")
  const [employmentType, setEmploymentType] = useState("")
  const [workMode, setWorkMode] = useState("")
  const [applied, setApplied] = useState({
    search: "",
    location: "",
    employmentType: "",
    workMode: "",
  })

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setApplied((current) => ({ ...current, search: search.trim() }))
    }, 300)
    return () => window.clearTimeout(timeout)
  }, [search])

  const query = useQuery({
    queryKey: careerKeys.list(applied),
    queryFn: () =>
      listPublicCareers({
        search: applied.search || undefined,
        location: applied.location || undefined,
        employmentType: applied.employmentType || undefined,
        workMode: applied.workMode || undefined,
        limit: 30,
      }),
  })

  const jobs = query.data?.items ?? []

  function submitFilters(event: React.FormEvent) {
    event.preventDefault()
    setApplied({
      search: search.trim(),
      location: location.trim(),
      employmentType,
      workMode,
    })
  }

  return (
    <div>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-violet/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-10 size-72 rounded-full bg-teal/30 blur-3xl" />
        <div className="relative mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20">
          <p className="text-sm font-medium text-teal">PeopleFlow Careers</p>
          <h1 className="mt-3 max-w-3xl font-heading text-4xl font-semibold tracking-tight text-balance text-white sm:text-5xl">
            Find Your Next Opportunity
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-white/75">
            Explore exciting career opportunities and take the next step in your professional journey.
          </p>

          <form
            className="mt-8 rounded-3xl bg-white p-2 text-navy-dark shadow-[var(--shadow-overlay)] scheme-light"
            onSubmit={submitFilters}
          >
            <div className="flex flex-col sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 flex-col divide-y divide-navy/10 sm:flex-row sm:items-center sm:divide-x sm:divide-y-0">
                <div className="relative min-w-0 flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-navy/40" />
                  <Input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search roles or skills"
                    aria-label="Search jobs"
                    className={cn(searchFieldClassName, "pl-10")}
                  />
                </div>
                <div className="relative min-w-0 flex-1">
                  <MapPin className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-navy/40" />
                  <Input
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder="Location"
                    aria-label="Location"
                    className={cn(searchFieldClassName, "pl-10")}
                  />
                </div>
                <div className="relative min-w-0 sm:w-[10.5rem] sm:shrink-0">
                  <NativeSelect
                    aria-label="Job type"
                    className={cn(
                      searchFieldClassName,
                      "w-full min-w-0 appearance-none pr-8",
                      !employmentType && "text-navy/45"
                    )}
                    value={employmentType}
                    onChange={(event) => setEmploymentType(event.target.value)}
                  >
                    <option value="" className="text-navy/45">
                      Job type
                    </option>
                    {EMPLOYMENT_TYPES.map((value) => (
                      <option key={value} value={value} className="text-navy-dark">
                        {EMPLOYMENT_TYPE_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-navy/40" />
                </div>
                <div className="relative min-w-0 sm:w-[10.5rem] sm:shrink-0">
                  <NativeSelect
                    aria-label="Work mode"
                    className={cn(
                      searchFieldClassName,
                      "w-full min-w-0 appearance-none pr-8",
                      !workMode && "text-navy/45"
                    )}
                    value={workMode}
                    onChange={(event) => setWorkMode(event.target.value)}
                  >
                    <option value="" className="text-navy/45">
                      Work mode
                    </option>
                    {MANDATE_WORK_MODES.map((value) => (
                      <option key={value} value={value} className="text-navy-dark">
                        {MANDATE_WORK_MODE_LABELS[value]}
                      </option>
                    ))}
                  </NativeSelect>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-navy/40" />
                </div>
              </div>
              <Button
                type="submit"
                size="lg"
                className="mt-2 h-11 w-full rounded-xl bg-navy text-white hover:bg-navy-dark sm:mt-0 sm:ml-2 sm:w-auto sm:px-5"
              >
                <Search />
                Search
              </Button>
            </div>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-5xl space-y-6 px-4 py-12 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-semibold">Open roles</h2>
            <p className="text-sm text-muted-foreground">
              {query.data ? `${query.data.total} live ${query.data.total === 1 ? "opening" : "openings"}` : "Loading openings"}
            </p>
          </div>
          <Link href={paths.login} className="text-sm text-muted-foreground underline-offset-4 hover:underline">
            Recruiter sign in
          </Link>
        </div>

        {query.isLoading ? <LoadingSkeleton rows={4} /> : null}
        {query.isError ? (
          <QueryErrorState
            title="Could not load careers"
            message={getErrorMessage(query.error, "Unable to load open roles")}
            onRetry={() => void query.refetch()}
          />
        ) : null}

        {query.data && jobs.length === 0 ? (
          <EmptyState
            title="No open roles right now"
            description="Open jobs and published mandates appear here. Check back soon."
          />
        ) : null}

        {jobs.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2">
            {jobs.map((job) => (
              <CareerJobCard key={job.id} job={job} />
            ))}
          </div>
        ) : null}
      </section>
    </div>
  )
}

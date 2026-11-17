"use client"

import { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  Banknote,
  Briefcase,
  Building2,
  CalendarCheck,
  Percent,
  Send,
  Timer,
  UserCheck,
  Users,
} from "lucide-react"

import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { LoadingSkeleton } from "@hr/components/shared/loading-state"
import { StatCard } from "@hr/components/shared/stat-card"
import { Input } from "@hr/components/ui/input"
import { Button } from "@hr/components/ui/button"
import {
  defaultRecruitmentDashboardRange,
  formatDashboardDays,
  formatDashboardMoney,
  formatDashboardPercent,
} from "@hr/constants/recruitment-dashboard"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { dashboardKeys, getRecruitmentDashboard } from "@hr/services/dashboard"
import { clientKeys, listClients } from "@hr/services/clients"
import { getErrorMessage } from "@hr/services/http"
import { mandateKeys, listMandates } from "@hr/services/mandates"
import { listMembers, organizationKeys } from "@hr/services/organization"

export function RecruitmentDashboardView() {
  const defaults = defaultRecruitmentDashboardRange()
  const [from, setFrom] = useState(defaults.from)
  const [to, setTo] = useState(defaults.to)
  const [clientId, setClientId] = useState("all")
  const [recruiterId, setRecruiterId] = useState("all")
  const [mandateId, setMandateId] = useState("all")

  const query = useMemo(
    () => ({
      from,
      to,
      clientId: clientId === "all" ? undefined : clientId,
      recruiterId: recruiterId === "all" ? undefined : recruiterId,
      mandateId: mandateId === "all" ? undefined : mandateId,
    }),
    [clientId, from, mandateId, recruiterId, to]
  )

  const dashboardQuery = useQuery({
    queryKey: dashboardKeys.recruitment(query),
    queryFn: () => getRecruitmentDashboard(query),
  })

  const clientsQuery = useQuery({
    queryKey: clientKeys.list({ limit: 50 }),
    queryFn: () => listClients({ limit: 50 }),
  })

  const mandatesQuery = useQuery({
    queryKey: mandateKeys.list({ limit: 50, clientId: query.clientId, recruiterId: query.recruiterId }),
    queryFn: () =>
      listMandates({ limit: 50, clientId: query.clientId, recruiterId: query.recruiterId }),
  })

  const membersQuery = useQuery({
    queryKey: organizationKeys.members,
    queryFn: listMembers,
  })

  const metrics = dashboardQuery.data?.metrics

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Recruitment consultancy"
        title="Recruitment dashboard"
        description="Funnel, conversion, time-to-fill, retention, and receivables. Filter by date, client, recruiter, or mandate."
        actions={
          <Button
            variant="outline"
            nativeButton={false}
            render={
              <a
                href="/PEOPLEFLOW_OPERATIONS.md"
                target="_blank"
                rel="noopener noreferrer"
              />
            }
          >
            Operating playbook
          </Button>
        }
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Input
          type="date"
          value={from}
          max={to}
          onChange={(event) => setFrom(event.target.value)}
          aria-label="From date"
        />
        <Input
          type="date"
          value={to}
          min={from}
          onChange={(event) => setTo(event.target.value)}
          aria-label="To date"
        />
        <NativeSelect
          className="w-full min-w-0"
          value={clientId}
          onChange={(event) => {
            setClientId(event.target.value)
            setMandateId("all")
          }}
          aria-label="Client"
        >
          <option value="all">All clients</option>
          {(clientsQuery.data?.items ?? []).map((client) => (
            <option key={client.id} value={client.id}>
              {client.companyName}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect
          className="w-full min-w-0"
          value={recruiterId}
          onChange={(event) => setRecruiterId(event.target.value)}
          aria-label="Recruiter"
        >
          <option value="all">All recruiters</option>
          {(membersQuery.data ?? []).map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect
          className="w-full min-w-0"
          value={mandateId}
          onChange={(event) => setMandateId(event.target.value)}
          aria-label="Mandate"
        >
          <option value="all">All mandates</option>
          {(mandatesQuery.data?.items ?? []).map((mandate) => (
            <option key={mandate.id} value={mandate.id}>
              {mandate.mandateNumber} · {mandate.position}
            </option>
          ))}
        </NativeSelect>
      </div>

      {dashboardQuery.isLoading ? (
        <LoadingSkeleton rows={8} />
      ) : dashboardQuery.isError || !metrics ? (
        <QueryErrorState
          message={getErrorMessage(dashboardQuery.error, "Unable to load recruitment metrics")}
          onRetry={() => dashboardQuery.refetch()}
        />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard label="Active clients" value={String(metrics.activeClients)} icon={Building2} />
            <StatCard label="Open mandates" value={String(metrics.openMandates)} icon={Briefcase} />
            <StatCard label="Total candidates" value={String(metrics.totalCandidates)} icon={Users} />
            <StatCard
              label="Candidates sourced"
              value={String(metrics.candidatesSourced)}
              hint="Added in the selected dates"
              icon={Users}
            />
            <StatCard
              label="Candidates screened"
              value={String(metrics.candidatesScreened)}
              hint="Evaluations in range"
            />
            <StatCard
              label="Candidates submitted"
              value={String(metrics.candidatesSubmitted)}
              icon={Send}
            />
            <StatCard
              label="Interviews scheduled"
              value={String(metrics.interviewsScheduled)}
              icon={CalendarCheck}
            />
            <StatCard label="Offers pending" value={String(metrics.offersPending)} hint="Sent, awaiting decision" />
            <StatCard label="Candidates joined" value={String(metrics.candidatesJoined)} icon={UserCheck} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              label="Time to first submission"
              value={formatDashboardDays(metrics.timeToFirstSubmissionDays)}
              hint="Average days from mandate open"
              icon={Timer}
            />
            <StatCard
              label="Time to fill"
              value={formatDashboardDays(metrics.timeToFillDays)}
              hint="Average days from mandate open to join"
              icon={Timer}
            />
            <StatCard
              label="Submission to interview"
              value={formatDashboardPercent(metrics.submissionToInterviewPercent)}
              icon={Percent}
            />
            <StatCard
              label="Interview to offer"
              value={formatDashboardPercent(metrics.interviewToOfferPercent)}
              icon={Percent}
            />
            <StatCard
              label="Offer to join"
              value={formatDashboardPercent(metrics.offerToJoinPercent)}
              hint="Joined vs accepted offers"
              icon={Percent}
            />
            <StatCard
              label="Joining dropout"
              value={formatDashboardPercent(metrics.joiningDropoutPercent)}
              hint="No-show and withdrawn of joining outcomes"
            />
            <StatCard
              label="90-day retention"
              value={formatDashboardPercent(metrics.retention90DayPercent)}
              hint="Retained of completed guarantee outcomes"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard
              label="Revenue"
              value={formatDashboardMoney(metrics.revenue)}
              hint="Collected on invoices in range"
              icon={Banknote}
            />
            <StatCard
              label="Outstanding receivables"
              value={formatDashboardMoney(metrics.outstandingReceivables)}
              hint="Unpaid balance on those invoices"
              icon={Banknote}
            />
          </div>

          {(metrics.revenuePerRecruiter?.length ?? 0) > 0 ? (
            <div className="mt-4 rounded-lg border p-4">
              <p className="mb-3 text-sm font-medium">Revenue per recruiter</p>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {metrics.revenuePerRecruiter.map((row) => (
                  <div key={row.recruiterId} className="rounded-md bg-muted/40 px-3 py-2 text-sm">
                    <p className="font-medium">{row.name}</p>
                    <p className="text-muted-foreground">{formatDashboardMoney(row.revenue)}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </PageContainer>
  )
}

"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import {
  Briefcase,
  ClipboardList,
  Contact,
  FileText,
  GitBranch,
  ScrollText,
} from "lucide-react"

import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { EmptyState } from "@hr/components/shared/empty-state"
import { LoadingSkeleton } from "@hr/components/shared/loading-state"
import { StatusBadge } from "@hr/components/shared/status-badge"
import { Badge } from "@hr/components/ui/badge"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@hr/components/ui/card"
import {
  PIPELINE_STAGE_LABELS,
  PIPELINE_STAGES,
  pipelineStageTone,
  type PipelineStage,
} from "@hr/constants/pipeline"
import { paths } from "@hr/constants/paths"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { cn } from "@hr/lib/utils"
import { getErrorMessage } from "@hr/services/http"
import { listMandates, mandateKeys } from "@hr/services/mandates"
import { listMembers, organizationKeys } from "@hr/services/organization"
import { getMandatePipeline, pipelineKeys } from "@hr/services/pipeline"
import type { PipelineItem } from "@hr/types/pipeline"

/** Primary hiring journey shown as the continuous board. */
const FLOW_STAGES: PipelineStage[] = [
  "SOURCED",
  "CONSENT_PENDING",
  "CONSENT_RECEIVED",
  "EVALUATED",
  "SUBMITTED",
  "INTERVIEW",
  "OFFER",
  "OFFER_ACCEPTED",
  "JOINED",
]

/** Side paths that still appear on the board when they have candidates. */
const EXCEPTION_STAGES: PipelineStage[] = [
  "DUPLICATE_REVIEW",
  "NOT_JOINED",
  "GUARANTEE",
  "REPLACEMENT",
  "CLOSED",
]

const SETUP_LINKS = [
  { href: paths.clients, label: "Clients", icon: Briefcase },
  { href: paths.agreements, label: "Agreements", icon: ScrollText },
  { href: paths.mandates, label: "Mandates", icon: ClipboardList },
  { href: paths.candidates, label: "Candidates", icon: Contact },
  { href: paths.invoices, label: "Invoices", icon: FileText },
] as const

function CandidateCard({ item }: { item: PipelineItem }) {
  return (
    <Card className="shadow-none">
      <CardHeader className="space-y-1 p-3 pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-sm leading-snug">{item.candidate.name}</CardTitle>
          <StatusBadge label={item.stageLabel} tone={pipelineStageTone(item.stage)} />
        </div>
        <p className="text-xs text-muted-foreground">
          {item.candidate.candidateNumber || item.candidate.email}
        </p>
      </CardHeader>
      <CardContent className="space-y-2 p-3 pt-0">
        <p className="text-xs text-muted-foreground">
          {item.mandate.mandateNumber} · {item.mandate.position}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {item.evaluationScore != null ? (
            <Badge variant="secondary" className="text-[10px]">
              Score {item.evaluationScore}
            </Badge>
          ) : null}
          {item.ownershipStatus ? (
            <Badge variant="outline" className="text-[10px]">
              Ownership {item.ownershipStatus}
            </Badge>
          ) : null}
        </div>
        <div className="flex flex-col gap-1.5">
          {item.quickActions.slice(0, 2).map((action) => (
            <Button
              key={`${action.label}-${action.href}`}
              size="sm"
              variant="outline"
              className="h-7 justify-start px-2 text-xs"
              nativeButton={false}
              render={<Link href={action.href} />}
            >
              {action.label}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function StageColumn({
  stage,
  items,
  count,
}: {
  stage: PipelineStage
  items: PipelineItem[]
  count: number
}) {
  return (
    <section className="flex w-72 shrink-0 flex-col rounded-xl border bg-muted/40">
      <header className="flex items-center justify-between gap-2 border-b px-3 py-2.5">
        <div>
          <h2 className="text-sm font-medium">{PIPELINE_STAGE_LABELS[stage]}</h2>
          <p className="text-[10px] text-muted-foreground">
            {stage === "JOINED" ? "End of hiring flow" : "Next step via actions"}
          </p>
        </div>
        <span className="font-number rounded-md bg-card px-1.5 py-0.5 text-xs text-muted-foreground ring-1 ring-border">
          {count}
        </span>
      </header>
      <div className="flex max-h-[min(70vh,640px)] min-h-40 flex-1 flex-col gap-2 overflow-y-auto px-2 py-3">
        {items.map((item) => (
          <CandidateCard key={`${item.candidateId}-${item.mandateId}`} item={item} />
        ))}
        {items.length === 0 ? (
          <p className="px-1 py-8 text-center text-xs text-muted-foreground">No candidates</p>
        ) : null}
      </div>
    </section>
  )
}

export function PipelineView() {
  const [mandateId, setMandateId] = useState("all")
  const [recruiterId, setRecruiterId] = useState("all")

  const queryInput = useMemo(
    () => ({
      mandateId: mandateId === "all" ? undefined : mandateId,
      recruiterId: recruiterId === "all" ? undefined : recruiterId,
      page: 1,
      limit: 200,
    }),
    [mandateId, recruiterId]
  )

  const pipelineQuery = useQuery({
    queryKey: pipelineKeys.list(queryInput),
    queryFn: () => getMandatePipeline(queryInput),
  })

  const mandatesQuery = useQuery({
    queryKey: mandateKeys.list({ limit: 50 }),
    queryFn: () => listMandates({ limit: 50 }),
  })

  const membersQuery = useQuery({
    queryKey: organizationKeys.members,
    queryFn: listMembers,
  })

  const data = pipelineQuery.data
  const stageCounts = data?.stageCounts
  const items = data?.items ?? []

  const itemsByStage = useMemo(() => {
    const map = Object.fromEntries(PIPELINE_STAGES.map((stage) => [stage, [] as PipelineItem[]])) as Record<
      PipelineStage,
      PipelineItem[]
    >
    for (const item of items) {
      map[item.stage]?.push(item)
    }
    return map
  }, [items])

  const visibleExceptionStages = EXCEPTION_STAGES.filter(
    (stage) => (stageCounts?.[stage] ?? 0) > 0 || itemsByStage[stage].length > 0
  )

  const boardStages = [...FLOW_STAGES, ...visibleExceptionStages]

  return (
    <PageContainer width="full">
      <PageHeader
        eyebrow="Recruitment"
        title="Hiring flow"
        description="One continuous process: source → consent → evaluate → submit → interview → offer → join. Use each card’s next action to move the candidate forward."
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {SETUP_LINKS.map((link) => {
          const Icon = link.icon
          return (
            <Button
              key={link.href}
              size="sm"
              variant="outline"
              nativeButton={false}
              render={<Link href={link.href} />}
            >
              <Icon className="size-3.5" />
              {link.label}
            </Button>
          )
        })}
      </div>

      <ol className="mb-6 flex gap-1 overflow-x-auto pb-1">
        {FLOW_STAGES.map((stage, index) => {
          const count = stageCounts?.[stage] ?? 0
          return (
            <li key={stage} className="flex min-w-0 items-center gap-1">
              <div
                className={cn(
                  "rounded-lg border px-2.5 py-1.5 text-center",
                  count > 0 ? "border-primary/40 bg-primary/5" : "border-border bg-background"
                )}
              >
                <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                  Step {index + 1}
                </p>
                <p className="whitespace-nowrap text-xs font-medium">{PIPELINE_STAGE_LABELS[stage]}</p>
                <p className="font-number text-[10px] text-muted-foreground">{count}</p>
              </div>
              {index < FLOW_STAGES.length - 1 ? (
                <span aria-hidden className="px-0.5 text-muted-foreground">
                  →
                </span>
              ) : null}
            </li>
          )
        })}
      </ol>

      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <NativeSelect
          aria-label="Filter by mandate"
          value={mandateId}
          onChange={(event) => setMandateId(event.target.value)}
        >
          <option value="all">All mandates</option>
          {(mandatesQuery.data?.items ?? []).map((mandate) => (
            <option key={mandate.id} value={mandate.id}>
              {mandate.mandateNumber} · {mandate.position}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label="Filter by recruiter"
          value={recruiterId}
          onChange={(event) => setRecruiterId(event.target.value)}
        >
          <option value="all">All recruiters</option>
          {(membersQuery.data ?? []).map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </NativeSelect>
      </div>

      {pipelineQuery.isLoading ? (
        <LoadingSkeleton />
      ) : pipelineQuery.isError ? (
        <QueryErrorState
          message={getErrorMessage(pipelineQuery.error, "Unable to load hiring flow")}
          onRetry={() => pipelineQuery.refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={GitBranch}
          title="No candidates in this hiring flow"
          description="Create a mandate, add candidates, then use consent or evaluation to place them on the board. Shortcuts above cover setup and commercial steps."
        />
      ) : (
        <div className="-mx-1 overflow-x-auto pb-2">
          <div className="flex w-max gap-3 px-1">
            {boardStages.map((stage) => (
              <StageColumn
                key={stage}
                stage={stage}
                items={itemsByStage[stage]}
                count={stageCounts?.[stage] ?? itemsByStage[stage].length}
              />
            ))}
          </div>
        </div>
      )}
    </PageContainer>
  )
}

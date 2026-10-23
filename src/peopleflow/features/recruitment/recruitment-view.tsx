"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Briefcase, Plus, UserPlus, Users } from "lucide-react"
import { toast } from "sonner"

import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { EmptyState } from "@hr/components/shared/empty-state"
import { LoadingSkeleton } from "@hr/components/shared/loading-state"
import { StatCard } from "@hr/components/shared/stat-card"
import { Button } from "@hr/components/ui/button"
import { Input } from "@hr/components/ui/input"
import {
  APPLICATION_STAGE_LABELS,
  JOB_STATUS_LABELS,
  KANBAN_STAGES,
} from "@hr/constants/recruitment"
import { PERMISSIONS } from "@hr/constants/permissions"
import { useListParams } from "@hr/features/organization/list-filters"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { ApplicationDialog } from "@hr/features/recruitment/application-dialog"
import { ApplyDialog } from "@hr/features/recruitment/apply-dialog"
import { CandidateCard } from "@hr/features/recruitment/candidate-card"
import { JobDialog } from "@hr/features/recruitment/job-dialog"
import { KanbanColumn } from "@hr/features/recruitment/kanban-column"
import { useAccess } from "@hr/hooks/use-access"
import { getErrorMessage } from "@hr/services/http"
import {
  getRecruitmentBoard,
  recruitmentKeys,
  updateApplication,
} from "@hr/services/recruitment"
import type { ApplicationStage, RecruitmentApplication, RecruitmentBoard } from "@hr/types/recruitment"

export function RecruitmentView() {
  const queryClient = useQueryClient()
  const searchParams = useSearchParams()
  const { replaceParams } = useListParams()
  const { can } = useAccess()
  const canManage = can(PERMISSIONS.RECRUITMENT_MANAGE)

  const [search, setSearch] = useState(searchParams.get("q") ?? "")
  const [jobOpen, setJobOpen] = useState(false)
  const [applyOpen, setApplyOpen] = useState(false)
  const [selected, setSelected] = useState<RecruitmentApplication | null>(null)
  const [showRejected, setShowRejected] = useState(false)

  const jobId = searchParams.get("jobId") || undefined
  const q = searchParams.get("q") ?? undefined
  const query = { jobId, search: q }

  useEffect(() => {
    if (searchParams.get("create") !== "1" || !canManage) {
      return
    }
    setJobOpen(true)
    replaceParams((params) => {
      params.delete("create")
    })
  }, [canManage, replaceParams, searchParams])

  useEffect(() => {
    setSearch(searchParams.get("q") ?? "")
  }, [searchParams])

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const current = searchParams.get("q") ?? ""
      if (search === current) return
      replaceParams((params) => {
        if (search.trim()) params.set("q", search.trim())
        else params.delete("q")
      })
    }, 300)
    return () => window.clearTimeout(timeout)
  }, [replaceParams, search, searchParams])

  const boardQuery = useQuery({
    queryKey: recruitmentKeys.board(query),
    queryFn: () => getRecruitmentBoard(query),
  })

  const board = boardQuery.data

  async function invalidate() {
    await queryClient.invalidateQueries({ queryKey: recruitmentKeys.all })
  }

  function setJobFilter(value: string) {
    replaceParams((params) => {
      if (!value || value === "all") params.delete("jobId")
      else params.set("jobId", value)
    })
  }

  async function moveCard(applicationId: string, stage: ApplicationStage) {
    const key = recruitmentKeys.board(query)
    const previous = queryClient.getQueryData<RecruitmentBoard>(key)
    const current = previous?.columns
      .flatMap((column) => column.items)
      .concat(previous.rejected ?? [])
      .find((item) => item.id === applicationId)

    if (!current || current.stage === stage) return

    queryClient.setQueryData<RecruitmentBoard>(key, (boardState) => {
      if (!boardState) return boardState
      const moved = {
        ...current,
        stage,
        stageLabel: APPLICATION_STAGE_LABELS[stage],
      }
      const without = (items: RecruitmentApplication[]) =>
        items.filter((item) => item.id !== applicationId)

      return {
        ...boardState,
        columns: boardState.columns.map((column) => ({
          ...column,
          items:
            column.stage === stage
              ? [...without(column.items), moved]
              : without(column.items),
        })),
        rejected: stage === "rejected" ? [...without(boardState.rejected), moved] : without(boardState.rejected),
      }
    })

    try {
      await updateApplication(applicationId, { stage, sortOrder: Date.now() })
    } catch (error) {
      queryClient.setQueryData(key, previous)
      toast.error(getErrorMessage(error, "Unable to move this candidate"))
    }
  }

  const emptyBoard =
    board &&
    board.columns.every((column) => column.items.length === 0) &&
    board.rejected.length === 0

  return (
    <PageContainer width="wide">
      <PageHeader
        title="Recruitment"
        description="Published mandates and staff-posted jobs land here. Candidates from the career page start in Applied."
        actions={
          canManage ? (
            <>
              <Button variant="outline" onClick={() => setJobOpen(true)}>
                <Briefcase />
                New job
              </Button>
              <Button onClick={() => setApplyOpen(true)} disabled={!board?.jobs.length}>
                <Plus />
                Add candidate
              </Button>
            </>
          ) : null
        }
      />

      {board ? (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Open jobs" value={String(board.summary.openJobs)} icon={Briefcase} />
          <StatCard label="In pipeline" value={String(board.summary.inPipeline)} icon={Users} />
          <StatCard label="Hired" value={String(board.summary.hired)} hint="This view" />
          <StatCard label="Rejected" value={String(board.summary.rejected)} />
        </div>
      ) : null}

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <NativeSelect
          aria-label="Job"
          value={jobId ?? "all"}
          onChange={(event) => setJobFilter(event.target.value)}
        >
          <option value="all">All jobs</option>
          {board?.jobs.map((job) => (
            <option key={job.id} value={job.id}>
              {job.title} · {JOB_STATUS_LABELS[job.status]}
            </option>
          ))}
        </NativeSelect>
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search candidates"
          className="sm:w-56"
        />
        {board && board.rejected.length > 0 ? (
          <Button variant="ghost" size="sm" onClick={() => setShowRejected((value) => !value)}>
            {showRejected ? "Hide rejected" : `Show rejected (${board.rejected.length})`}
          </Button>
        ) : null}
      </div>

      {boardQuery.isLoading ? <LoadingSkeleton rows={8} /> : null}
      {boardQuery.isError ? (
        <QueryErrorState
          title="Could not load recruitment"
          message={getErrorMessage(boardQuery.error, "Unable to load the hiring board")}
          onRetry={() => void boardQuery.refetch()}
        />
      ) : null}

      {board && board.jobs.length === 0 ? (
        <EmptyState
          icon={UserPlus}
          title="No open jobs yet"
            description="Create a job opening or publish a mandate as Open, then add candidates to Applied."
          action={
            canManage ? (
              <Button onClick={() => setJobOpen(true)}>
                <Briefcase />
                New job
              </Button>
            ) : undefined
          }
        />
      ) : null}

      {board && board.jobs.length > 0 && emptyBoard ? (
        <EmptyState
          icon={Users}
          title="Pipeline is empty"
          description="Add a candidate to start the board. Drag cards across Applied through Hired."
          action={
            canManage ? (
              <Button onClick={() => setApplyOpen(true)}>Add candidate</Button>
            ) : undefined
          }
        />
      ) : null}

      {board && !emptyBoard ? (
        <div className="-mx-1 overflow-x-auto pb-4">
          <div className="flex min-w-max gap-3 px-1">
            {KANBAN_STAGES.map((stage) => {
              const column = board.columns.find((item) => item.stage === stage)
              return (
                <KanbanColumn
                  key={stage}
                  stage={stage}
                  label={column?.label ?? APPLICATION_STAGE_LABELS[stage]}
                  items={column?.items ?? []}
                  canManage={canManage}
                  onOpen={setSelected}
                  onDropCard={moveCard}
                />
              )
            })}
          </div>
        </div>
      ) : null}

      {showRejected && board && board.rejected.length > 0 ? (
        <section className="mt-4 rounded-xl border bg-muted/30 p-3">
          <h2 className="mb-3 text-sm font-medium">Rejected</h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {board.rejected.map((application) => (
              <CandidateCard
                key={application.id}
                application={application}
                canDrag={canManage}
                onOpen={setSelected}
              />
            ))}
          </div>
        </section>
      ) : null}

      <JobDialog open={jobOpen} onOpenChange={setJobOpen} onSaved={invalidate} />
      <ApplyDialog
        open={applyOpen}
        onOpenChange={setApplyOpen}
        jobs={board?.jobs ?? []}
        defaultJobId={jobId}
        onSaved={invalidate}
      />
      <ApplicationDialog
        application={selected}
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null)
        }}
        onSaved={invalidate}
      />
    </PageContainer>
  )
}

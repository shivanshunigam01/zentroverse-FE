"use client"

import { useState } from "react"

import { APPLICATION_DRAG_TYPE } from "@hr/constants/recruitment"
import { CandidateCard } from "@hr/features/recruitment/candidate-card"
import { cn } from "@hr/lib/utils"
import type { ApplicationStage, RecruitmentApplication } from "@hr/types/recruitment"

export function KanbanColumn({
  stage,
  label,
  items,
  canManage,
  onOpen,
  onDropCard,
}: {
  stage: ApplicationStage
  label: string
  items: RecruitmentApplication[]
  canManage: boolean
  onOpen: (application: RecruitmentApplication) => void
  onDropCard: (applicationId: string, stage: ApplicationStage) => void
}) {
  const [over, setOver] = useState(false)

  return (
    <section
      className={cn(
        "flex w-72 shrink-0 flex-col rounded-xl border bg-muted/40",
        over && canManage && "border-coral/50 bg-coral/5"
      )}
      onDragOver={(event) => {
        if (!canManage) return
        event.preventDefault()
        event.dataTransfer.dropEffect = "move"
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        if (!canManage) return
        event.preventDefault()
        setOver(false)
        const id =
          event.dataTransfer.getData(APPLICATION_DRAG_TYPE) ||
          event.dataTransfer.getData("text/plain")
        if (id) onDropCard(id, stage)
      }}
    >
      <header className="flex items-center justify-between gap-2 px-3 py-2.5">
        <h2 className="text-sm font-medium">{label}</h2>
        <span className="font-number rounded-md bg-card px-1.5 py-0.5 text-xs text-muted-foreground ring-1 ring-border">
          {items.length}
        </span>
      </header>
      <div className="flex min-h-40 flex-1 flex-col gap-2 overflow-y-auto px-2 pb-3">
        {items.map((application) => (
          <CandidateCard
            key={application.id}
            application={application}
            canDrag={canManage}
            onOpen={onOpen}
          />
        ))}
        {items.length === 0 ? (
          <p className="px-1 py-6 text-center text-xs text-muted-foreground">Drop candidates here</p>
        ) : null}
      </div>
    </section>
  )
}

"use client"

import { APPLICATION_DRAG_TYPE, formatExperience } from "@hr/constants/recruitment"
import { Badge } from "@hr/components/ui/badge"
import { cn } from "@hr/lib/utils"
import type { RecruitmentApplication } from "@hr/types/recruitment"

export function CandidateCard({
  application,
  canDrag = false,
  onOpen,
}: {
  application: RecruitmentApplication
  canDrag?: boolean
  onOpen: (application: RecruitmentApplication) => void
}) {
  const candidate = application.candidate
  const skills = candidate?.skills.slice(0, 3) ?? []
  const extra = Math.max(0, (candidate?.skills.length ?? 0) - skills.length)

  return (
    <button
      type="button"
      draggable={canDrag}
      onDragStart={(event) => {
        if (!canDrag) return
        event.dataTransfer.setData(APPLICATION_DRAG_TYPE, application.id)
        event.dataTransfer.setData("text/plain", application.id)
        event.dataTransfer.effectAllowed = "move"
      }}
      onClick={() => onOpen(application)}
      className={cn(
        "w-full rounded-lg border bg-card p-3 text-left shadow-[var(--shadow-xs)] ring-1 ring-transparent transition-colors",
        "hover:border-foreground/20 hover:ring-ring/20",
        canDrag && "cursor-grab active:cursor-grabbing"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-medium">{candidate?.name ?? "Unknown"}</p>
          <p className="truncate text-xs text-muted-foreground">
            {application.job?.title ?? "Open role"}
          </p>
        </div>
        <span className="font-number shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium">
          {formatExperience(candidate?.experience ?? 0)}
        </span>
      </div>
      {skills.length > 0 ? (
        <div className="mt-2.5 flex flex-wrap gap-1">
          {skills.map((skill) => (
            <Badge key={skill} variant="secondary" className="font-normal">
              {skill}
            </Badge>
          ))}
          {extra > 0 ? (
            <Badge variant="outline" className="font-normal">
              +{extra}
            </Badge>
          ) : null}
        </div>
      ) : null}
      <p className="mt-2.5 text-[11px] text-muted-foreground">
        Applied {application.appliedLabel || application.appliedDate}
      </p>
    </button>
  )
}

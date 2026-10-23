"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"

import { StatusBadge } from "@hr/components/shared/status-badge"
import { Badge } from "@hr/components/ui/badge"
import { Button } from "@hr/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@hr/components/ui/dialog"
import { Field, FieldLabel } from "@hr/components/ui/field"
import { Textarea } from "@hr/components/ui/textarea"
import { EMPLOYMENT_TYPE_LABELS, type EmploymentType } from "@hr/constants/employees"
import {
  APPLICATION_STAGE_LABELS,
  APPLICATION_STAGES,
  formatExperience,
  stageTone,
} from "@hr/constants/recruitment"
import { NativeSelect } from "@hr/features/organization/native-select"
import { PERMISSIONS } from "@hr/constants/permissions"
import { useAccess } from "@hr/hooks/use-access"
import { updateApplication } from "@hr/services/recruitment"
import { getErrorMessage } from "@hr/services/http"
import type { ApplicationStage, RecruitmentApplication } from "@hr/types/recruitment"

export function ApplicationDialog({
  application,
  open,
  onOpenChange,
  onSaved,
}: {
  application: RecruitmentApplication | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved: () => Promise<void>
}) {
  const { can } = useAccess()
  const canManage = can(PERMISSIONS.RECRUITMENT_MANAGE)
  const [notes, setNotes] = useState("")
  const [stage, setStage] = useState<ApplicationStage>("applied")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!application) return
    setNotes(application.notes)
    setStage(application.stage)
  }, [application])

  async function save(next?: { stage?: ApplicationStage; notes?: string }) {
    if (!application) return
    setSaving(true)
    try {
      await updateApplication(application.id, {
        stage: next?.stage ?? stage,
        notes: next?.notes ?? notes,
      })
      toast.success("Application updated")
      await onSaved()
      onOpenChange(false)
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to update this application"))
    } finally {
      setSaving(false)
    }
  }

  const candidate = application?.candidate
  const job = application?.job

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg" className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{candidate?.name ?? "Candidate"}</DialogTitle>
          <DialogDescription>
            {job?.title ?? "Role"}
            {job?.location ? ` · ${job.location}` : ""}
            {job?.employmentType
              ? ` · ${EMPLOYMENT_TYPE_LABELS[job.employmentType as EmploymentType] ?? job.employmentType}`
              : ""}
          </DialogDescription>
        </DialogHeader>
        {application ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge label={APPLICATION_STAGE_LABELS[stage]} tone={stageTone(stage)} />
              <span className="text-sm text-muted-foreground">
                {formatExperience(candidate?.experience ?? 0)} · Applied {application.appliedLabel}
              </span>
            </div>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted-foreground">Email</dt>
                <dd>{candidate?.email || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Phone</dt>
                <dd>{candidate?.phone || "—"}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-muted-foreground">Resume</dt>
                <dd>
                  {candidate?.resume ? (
                    <a
                      href={candidate.resume}
                      target="_blank"
                      rel="noreferrer"
                      className="text-coral underline-offset-4 hover:underline"
                    >
                      {candidate.resumeFileName || candidate.resume}
                    </a>
                  ) : (
                    "—"
                  )}
                </dd>
              </div>
            </dl>
            {candidate?.skills.length ? (
              <div className="flex flex-wrap gap-1">
                {candidate.skills.map((skill) => (
                  <Badge key={skill} variant="secondary" className="font-normal">
                    {skill}
                  </Badge>
                ))}
              </div>
            ) : null}
            {canManage ? (
              <>
                <Field>
                  <FieldLabel htmlFor="app-stage">Stage</FieldLabel>
                  <NativeSelect
                    id="app-stage"
                    className="w-full min-w-0"
                    value={stage}
                    onChange={(event) => setStage(event.target.value as ApplicationStage)}
                  >
                    {APPLICATION_STAGES.map((item) => (
                      <option key={item} value={item}>
                        {APPLICATION_STAGE_LABELS[item]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field>
                  <FieldLabel htmlFor="app-notes">Notes</FieldLabel>
                  <Textarea
                    id="app-notes"
                    rows={4}
                    placeholder="Interview notes or next steps"
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                  />
                </Field>
              </>
            ) : application.notes ? (
              <p className="text-sm whitespace-pre-wrap text-muted-foreground">{application.notes}</p>
            ) : null}
          </div>
        ) : null}
        <DialogFooter>
          {canManage && application?.stage !== "rejected" ? (
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => void save({ stage: "rejected" })}
            >
              Reject
            </Button>
          ) : null}
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          {canManage ? (
            <Button type="button" disabled={saving} onClick={() => void save()}>
              {saving ? "Saving" : "Save"}
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

"use client"

import { useEffect, useState } from "react"
import { MoreHorizontal, Target } from "lucide-react"
import { toast } from "sonner"

import { ConfirmDialog } from "@hr/components/shared/confirm-dialog"
import { EmptyState } from "@hr/components/shared/empty-state"
import { StatusBadge } from "@hr/components/shared/status-badge"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@hr/components/ui/dropdown-menu"
import { Input } from "@hr/components/ui/input"
import { Progress } from "@hr/components/ui/progress"
import { GOAL_STATUS_LABELS, goalStatusTone } from "@hr/constants/performance"
import { GoalDialog } from "@hr/features/performance/goal-dialog"
import { getErrorMessage } from "@hr/services/http"
import { deleteGoal, updateGoalProgress } from "@hr/services/performance"
import type { Goal } from "@hr/types/performance"

export function GoalCards({
  employeeId,
  items,
  canWrite,
  onChanged,
}: {
  employeeId: string
  items: Goal[]
  canWrite: boolean
  onChanged: () => Promise<void> | void
}) {
  const [editing, setEditing] = useState<Goal | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [removing, setRemoving] = useState<Goal | null>(null)
  const [deleting, setDeleting] = useState(false)

  async function confirmDelete() {
    if (!removing) return
    setDeleting(true)
    try {
      await deleteGoal(removing.id)
      toast.success("Goal deleted")
      setRemoving(null)
      await onChanged()
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete this goal"))
    } finally {
      setDeleting(false)
    }
  }

  if (items.length === 0) {
    return (
      <>
        <EmptyState
          icon={Target}
          title="No goals yet"
          description="Add a goal to track progress against a deadline."
          action={
            canWrite ? (
              <Button
                onClick={() => {
                  setEditing(null)
                  setDialogOpen(true)
                }}
              >
                New goal
              </Button>
            ) : null
          }
        />
        <GoalDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          employeeId={employeeId}
          goal={editing}
          onSaved={onChanged}
        />
      </>
    )
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((goal) => (
          <GoalCard
            key={goal.id}
            goal={goal}
            canWrite={canWrite}
            onEdit={() => {
              setEditing(goal)
              setDialogOpen(true)
            }}
            onDelete={() => setRemoving(goal)}
            onChanged={onChanged}
          />
        ))}
      </div>
      <GoalDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) setEditing(null)
        }}
        employeeId={employeeId}
        goal={editing}
        onSaved={onChanged}
      />
      <ConfirmDialog
        open={Boolean(removing)}
        onOpenChange={(open) => {
          if (!open && !deleting) setRemoving(null)
        }}
        title="Delete this goal?"
        description={removing ? `${removing.title} will be removed.` : ""}
        confirmLabel="Delete"
        tone="danger"
        confirming={deleting}
        onConfirm={confirmDelete}
      />
    </>
  )
}

function GoalCard({
  goal,
  canWrite,
  onEdit,
  onDelete,
  onChanged,
}: {
  goal: Goal
  canWrite: boolean
  onEdit: () => void
  onDelete: () => void
  onChanged: () => Promise<void> | void
}) {
  const [progress, setProgress] = useState(goal.progress)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setProgress(goal.progress)
  }, [goal.progress])

  async function saveProgress(next: number) {
    const value = Math.min(100, Math.max(0, Math.round(next)))
    if (!Number.isFinite(value)) {
      setProgress(goal.progress)
      return
    }
    setProgress(value)
    if (value === goal.progress) return
    setSaving(true)
    try {
      await updateGoalProgress(goal.id, value)
      await onChanged()
    } catch (error) {
      setProgress(goal.progress)
      toast.error(getErrorMessage(error, "Unable to update progress"))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
        <div className="min-w-0">
          <CardTitle className="text-base">{goal.title}</CardTitle>
          <CardDescription>
            {goal.deadlineLabel ? `Due ${goal.deadlineLabel}` : "No deadline"}
            {goal.overdue ? " · Overdue" : ""}
          </CardDescription>
        </div>
        <div className="flex items-center gap-1">
          <StatusBadge label={GOAL_STATUS_LABELS[goal.status]} tone={goalStatusTone(goal.status)} />
          {canWrite ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="ghost" size="icon-sm" aria-label="Goal actions" />}
              >
                <MoreHorizontal />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onEdit}>Edit</DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onClick={onDelete}>
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {goal.description ? <p className="text-sm text-muted-foreground">{goal.description}</p> : null}
        <Progress value={progress} className="w-full">
          <span className="sr-only">{progress}% complete</span>
        </Progress>
        {canWrite && goal.status !== "cancelled" ? (
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={100}
              value={progress}
              disabled={saving}
              aria-label="Goal progress"
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-muted accent-primary"
              onChange={(event) => setProgress(Number(event.target.value))}
              onPointerUp={(event) => void saveProgress(Number(event.currentTarget.value))}
              onKeyUp={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  void saveProgress(Number(event.currentTarget.value))
                }
              }}
            />
            <Input
              type="number"
              min={0}
              max={100}
              value={progress}
              disabled={saving}
              className="w-16"
              aria-label="Progress percent"
              onChange={(event) => setProgress(Number(event.target.value))}
              onBlur={() => void saveProgress(progress)}
            />
          </div>
        ) : (
          <p className="text-sm text-muted-foreground tabular-nums">{progress}%</p>
        )}
      </CardContent>
    </Card>
  )
}

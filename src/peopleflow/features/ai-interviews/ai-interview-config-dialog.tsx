"use client"

import { useEffect, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { Can } from "@hr/components/auth/can"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@hr/components/ui/dialog"
import { Button } from "@hr/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import { AI_INTERVIEW_MODE_LABELS, AI_INTERVIEW_MODES, type AiInterviewMode } from "@hr/constants/ai-interviews"
import { PERMISSIONS } from "@hr/constants/permissions"
import { NativeSelect } from "@hr/features/organization/native-select"
import { getErrorMessage } from "@hr/services/http"
import {
  aiInterviewKeys,
  getAiInterviewConfig,
  updateAiInterviewConfig,
} from "@hr/services/ai-interviews"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AiInterviewConfigDialog({ open, onOpenChange }: Props) {
  const queryClient = useQueryClient()
  const [passingScore, setPassingScore] = useState("70")
  const [expiryHours, setExpiryHours] = useState("72")
  const [interviewMode, setInterviewMode] = useState<AiInterviewMode>("BOTH")

  const configQuery = useQuery({
    queryKey: aiInterviewKeys.config,
    queryFn: getAiInterviewConfig,
    enabled: open,
  })

  useEffect(() => {
    if (configQuery.data) {
      setPassingScore(String(configQuery.data.passingScore))
      setExpiryHours(String(configQuery.data.interviewExpiryHours))
      setInterviewMode(configQuery.data.interviewMode ?? "BOTH")
    }
  }, [configQuery.data])

  const mutation = useMutation({
    mutationFn: () =>
      updateAiInterviewConfig({
        passingScore: Number(passingScore),
        interviewExpiryHours: Number(expiryHours),
        interviewMode,
      }),
    onSuccess: () => {
      toast.success("AI interview settings updated")
      queryClient.invalidateQueries({ queryKey: aiInterviewKeys.config })
      onOpenChange(false)
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>AI Interview Settings</DialogTitle>
          <DialogDescription>
            Configure passing score, interview mode, and link expiry for your organization.
          </DialogDescription>
        </DialogHeader>

        <FieldGroup>
          <Field>
            <FieldLabel>Passing score (%)</FieldLabel>
            <Input
              type="number"
              min={0}
              max={100}
              value={passingScore}
              onChange={(e) => setPassingScore(e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel>Interview link expiry (hours)</FieldLabel>
            <Input
              type="number"
              min={1}
              max={720}
              value={expiryHours}
              onChange={(e) => setExpiryHours(e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel>Interview mode</FieldLabel>
            <NativeSelect
              value={interviewMode}
              onChange={(e) => setInterviewMode(e.target.value as AiInterviewMode)}
            >
              {AI_INTERVIEW_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {AI_INTERVIEW_MODE_LABELS[mode]}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </FieldGroup>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
            <Button onClick={() => mutation.mutate()} disabled={mutation.isPending}>
              Save settings
            </Button>
          </Can>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

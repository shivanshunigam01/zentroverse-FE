"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, Copy, RefreshCw, Send } from "lucide-react"
import { toast } from "sonner"

import { Can } from "@hr/components/auth/can"
import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@hr/components/ui/dialog"
import { LoadingSkeleton } from "@hr/components/shared/loading-state"
import { StatusBadge } from "@hr/components/shared/status-badge"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@hr/components/ui/card"
import { Progress } from "@hr/components/ui/progress"
import {
  aiInterviewResultTone,
  aiInterviewStatusTone,
} from "@hr/constants/ai-interviews"
import { PERMISSIONS } from "@hr/constants/permissions"
import { paths } from "@hr/constants/paths"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { getErrorMessage } from "@hr/services/http"
import {
  aiInterviewKeys,
  getAiInterview,
  overrideAiInterviewResult,
  regenerateAiInterviewLink,
  resendAiInterviewInvitation,
} from "@hr/services/ai-interviews"

type Props = {
  interviewId: string
}

export function AiInterviewDetail({ interviewId }: Props) {
  const queryClient = useQueryClient()
  const [overrideOpen, setOverrideOpen] = useState(false)
  const [overrideResult, setOverrideResult] = useState<"PASSED" | "FAILED">("PASSED")

  const query = useQuery({
    queryKey: aiInterviewKeys.detail(interviewId),
    queryFn: () => getAiInterview(interviewId),
  })

  const interview = query.data

  const resendMutation = useMutation({
    mutationFn: () => resendAiInterviewInvitation(interviewId),
    onSuccess: () => {
      toast.success("Invitation resent")
      queryClient.invalidateQueries({ queryKey: aiInterviewKeys.detail(interviewId) })
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const regenerateMutation = useMutation({
    mutationFn: () => regenerateAiInterviewLink(interviewId),
    onSuccess: () => {
      toast.success("Interview link regenerated")
      queryClient.invalidateQueries({ queryKey: aiInterviewKeys.detail(interviewId) })
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const overrideMutation = useMutation({
    mutationFn: () => overrideAiInterviewResult(interviewId, { result: overrideResult }),
    onSuccess: () => {
      toast.success("Result overridden")
      setOverrideOpen(false)
      queryClient.invalidateQueries({ queryKey: aiInterviewKeys.detail(interviewId) })
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  if (query.isLoading) return <LoadingSkeleton rows={8} />
  if (query.isError) {
    return (
      <PageContainer>
        <QueryErrorState
          message={getErrorMessage(query.error, "Unable to load AI interview")}
          onRetry={() => query.refetch()}
        />
      </PageContainer>
    )
  }
  if (!interview) return null

  const effectiveResult = interview.overriddenResult || interview.result

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Recruitment consultancy"
        title={interview.candidate?.name ?? "AI Interview"}
        description={`${interview.jobTitle} · ${interview.companyName}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button nativeButton={false} variant="outline" render={<Link href={paths.aiInterviews} />}>
              <ArrowLeft className="size-4" />
              Back
            </Button>
            <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
              <Button
                variant="outline"
                onClick={() => resendMutation.mutate()}
                disabled={resendMutation.isPending}
              >
                <Send className="size-4" />
                Resend link
              </Button>
              <Button
                variant="outline"
                onClick={() => regenerateMutation.mutate()}
                disabled={regenerateMutation.isPending || interview.status === "COMPLETED"}
              >
                <RefreshCw className="size-4" />
                Regenerate link
              </Button>
              {interview.status === "COMPLETED" ? (
                <Button variant="outline" onClick={() => setOverrideOpen(true)}>
                  Override result
                </Button>
              ) : null}
            </Can>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status</span>
              <StatusBadge tone={aiInterviewStatusTone(interview.status)} label={interview.statusLabel} />
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Result</span>
              <StatusBadge
                tone={aiInterviewResultTone(effectiveResult as typeof interview.result)}
                label={
                  interview.overriddenResult
                    ? `${interview.overriddenResult} (override)`
                    : interview.resultLabel
                }
              />
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Final score</span>
              <span className="font-medium">
                {interview.finalScore != null ? `${interview.finalScore}%` : "—"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Passing score</span>
              <span>{interview.passingScoreUsed}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Resume match</span>
              <span>{interview.resumeAnalysis?.jobMatchScore ?? 0}%</span>
            </div>
            {interview.interviewLink ? (
              <div className="space-y-2">
                <span className="text-muted-foreground">Interview link</span>
                <div className="flex gap-2">
                  <code className="bg-muted flex-1 truncate rounded px-2 py-1 text-xs">
                    {interview.interviewLink}
                  </code>
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard.writeText(interview.interviewLink)
                      toast.success("Link copied")
                    }}
                  >
                    <Copy className="size-4" />
                  </Button>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Resume Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <p className="text-muted-foreground mb-1">Strengths</p>
              <ul className="list-inside list-disc">
                {(interview.resumeAnalysis?.strengths ?? []).map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Missing skills</p>
              <ul className="list-inside list-disc">
                {(interview.resumeAnalysis?.missingSkills ?? []).map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Technologies</p>
              <p>{(interview.resumeAnalysis?.technologies ?? []).join(", ") || "—"}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Questions & Answers</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {interview.questions.map((q) => (
            <div key={q.id} className="border-b pb-6 last:border-0">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-muted-foreground text-sm">
                  Question {q.order} · {q.category} · {q.difficulty}
                </span>
                {q.score != null ? (
                  <span className="font-medium">{q.score}%</span>
                ) : null}
              </div>
              <p className="mb-3 font-medium">{q.question}</p>
              {q.candidateAnswer ? (
                <div className="bg-muted mb-3 rounded-lg p-3 text-sm">
                  <p className="text-muted-foreground mb-1">Answer</p>
                  <p className="whitespace-pre-wrap">{q.candidateAnswer}</p>
                </div>
              ) : (
                <p className="text-muted-foreground text-sm italic">Not answered yet</p>
              )}
              {q.feedback ? (
                <p className="text-muted-foreground text-sm">{q.feedback}</p>
              ) : null}
            </div>
          ))}
        </CardContent>
      </Card>

      {interview.evaluation ? (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>AI Evaluation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Technical", value: interview.evaluation.technicalScore },
                { label: "Communication", value: interview.evaluation.communicationScore },
                { label: "Problem solving", value: interview.evaluation.problemSolvingScore },
                { label: "Relevance", value: interview.evaluation.relevanceScore },
              ].map((item) => (
                <div key={item.label}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{item.label}</span>
                    <span>{item.value}%</span>
                  </div>
                  <Progress value={item.value} />
                </div>
              ))}
            </div>
            <p className="text-sm">{interview.evaluation.overallFeedback}</p>
            <p className="text-muted-foreground text-sm">{interview.evaluation.recommendation}</p>
          </CardContent>
        </Card>
      ) : null}

      <Dialog open={overrideOpen} onOpenChange={setOverrideOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Override AI result</DialogTitle>
            <DialogDescription>
              Manually set the pass/fail result for this candidate.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2">
            <Button
              variant={overrideResult === "PASSED" ? "default" : "outline"}
              onClick={() => setOverrideResult("PASSED")}
            >
              Pass
            </Button>
            <Button
              variant={overrideResult === "FAILED" ? "default" : "outline"}
              onClick={() => setOverrideResult("FAILED")}
            >
              Fail
            </Button>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOverrideOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => overrideMutation.mutate()} disabled={overrideMutation.isPending}>
              Override
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  )
}

"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Bot, CheckCircle2, Clock, Mic, MicOff, Volume2 } from "lucide-react"
import { toast } from "sonner"

import { EmptyState } from "@hr/components/shared/empty-state"
import { LoadingSkeleton } from "@hr/components/shared/loading-state"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@hr/components/ui/card"
import { Progress } from "@hr/components/ui/progress"
import { Textarea } from "@hr/components/ui/textarea"
import type { AiInterviewMode } from "@hr/constants/ai-interviews"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { useVoiceInterview } from "@hr/hooks/use-voice-interview"
import { getErrorMessage } from "@hr/services/http"
import {
  aiInterviewKeys,
  getPublicAiInterview,
  startPublicAiInterview,
  submitPublicAiInterviewAnswer,
} from "@hr/services/ai-interviews"

const INTERVIEW_DURATION_SECONDS = 30 * 60

type Props = {
  token: string
}

type AnswerMode = "TEXT" | "VOICE"

export function AiInterviewSession({ token }: Props) {
  const queryClient = useQueryClient()
  const [answer, setAnswer] = useState("")
  const [answerMode, setAnswerMode] = useState<AnswerMode>("TEXT")
  const [elapsed, setElapsed] = useState(0)
  const [started, setStarted] = useState(false)
  const spokenQuestionRef = useRef<number | null>(null)
  const voice = useVoiceInterview()

  const query = useQuery({
    queryKey: aiInterviewKeys.session(token),
    queryFn: () => getPublicAiInterview(token),
  })

  const startMutation = useMutation({
    mutationFn: () => startPublicAiInterview(token),
    onSuccess: () => {
      setStarted(true)
      queryClient.invalidateQueries({ queryKey: aiInterviewKeys.session(token) })
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const submitMutation = useMutation({
    mutationFn: (body: { questionOrder: number; answer: string; answerMode: AnswerMode }) =>
      submitPublicAiInterviewAnswer(token, body),
    onSuccess: () => {
      setAnswer("")
      voice.stopListening()
      voice.stopSpeaking()
      spokenQuestionRef.current = null
      queryClient.invalidateQueries({ queryKey: aiInterviewKeys.session(token) })
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const session = query.data
  const interview = session?.interview
  const interviewMode: AiInterviewMode = session?.interviewMode ?? "BOTH"
  const currentOrder = session?.currentQuestionOrder
  const totalQuestions = session?.totalQuestions ?? 5
  const isCompleted = session?.isCompleted ?? false

  const currentQuestion = useMemo(
    () => interview?.questions.find((q) => q.order === currentOrder),
    [interview?.questions, currentOrder]
  )

  const answeredCount = useMemo(
    () => interview?.questions.filter((q) => q.submittedAt).length ?? 0,
    [interview?.questions]
  )

  const progress = isCompleted ? 100 : Math.round((answeredCount / totalQuestions) * 100)
  const showTextInput = interviewMode === "TEXT" || interviewMode === "BOTH"
  const showVoiceInput = interviewMode === "VOICE" || interviewMode === "BOTH"

  useEffect(() => {
    if (interviewMode === "VOICE") setAnswerMode("VOICE")
    else if (interviewMode === "TEXT") setAnswerMode("TEXT")
  }, [interviewMode])

  useEffect(() => {
    if (!started && interview?.status === "IN_PROGRESS") {
      setStarted(true)
    }
  }, [started, interview?.status])

  useEffect(() => {
    if (!started || isCompleted) return
    const timer = window.setInterval(() => {
      setElapsed((prev) => prev + 1)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [started, isCompleted])

  useEffect(() => {
    if (!currentQuestion || !showVoiceInput || !voice.isSupported) return
    if (spokenQuestionRef.current === currentQuestion.order) return

    spokenQuestionRef.current = currentQuestion.order
    void voice.speak(`Question ${currentQuestion.order}. ${currentQuestion.question}`)
  }, [currentQuestion, showVoiceInput, voice])

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
  }, [])

  const remaining = Math.max(0, INTERVIEW_DURATION_SECONDS - elapsed)

  function toggleListening() {
    if (voice.isListening) {
      voice.stopListening()
      return
    }

    const startedListening = voice.startListening((transcript, isFinal) => {
      setAnswer(transcript)
      if (isFinal) setAnswerMode("VOICE")
    })

    if (!startedListening) {
      toast.error("Voice input is not supported in this browser. Please type your answer.")
    }
  }

  if (query.isLoading) return <LoadingSkeleton rows={6} />
  if (query.isError) {
    return (
      <div className="mx-auto max-w-2xl py-12">
        <QueryErrorState
          message={getErrorMessage(query.error, "Unable to load interview")}
          onRetry={() => query.refetch()}
        />
      </div>
    )
  }
  if (!interview) return null

  if (isCompleted) {
    return (
      <div className="mx-auto max-w-2xl py-12">
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <CheckCircle2 className="text-brand size-12" />
            <h1 className="text-2xl font-semibold">Interview Complete</h1>
            <p className="text-muted-foreground">
              Thank you for completing the AI assessment for {interview.jobTitle}.
            </p>
            {interview.finalScore != null ? (
              <p className="text-lg font-medium">Your score: {interview.finalScore}%</p>
            ) : (
              <p className="text-muted-foreground text-sm">
                Your responses are being evaluated. The recruiter will be in touch.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!started && interview.status === "SCHEDULED") {
    return (
      <div className="mx-auto max-w-2xl py-12">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="size-5" />
              AI Interview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>Hello, {interview.candidate?.name ?? "Candidate"}!</p>
            <p className="text-muted-foreground text-sm">
              You are about to begin the AI assessment for the{" "}
              <strong>{interview.jobTitle}</strong> position at{" "}
              <strong>{interview.companyName}</strong>.
            </p>
            <ul className="text-muted-foreground list-inside list-disc text-sm">
              <li>{totalQuestions} personalized questions</li>
              <li>Estimated duration: 30 minutes</li>
              {interviewMode === "VOICE" ? (
                <li>Answer using your microphone — questions will be read aloud</li>
              ) : interviewMode === "BOTH" ? (
                <li>Answer by typing or using your microphone</li>
              ) : (
                <li>Answer each question in the text box</li>
              )}
              <li>Previous answers cannot be edited</li>
            </ul>
            <Button
              className="w-full"
              onClick={() => startMutation.mutate()}
              disabled={startMutation.isPending}
            >
              Start Interview
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!currentQuestion) {
    return (
      <div className="mx-auto max-w-2xl py-12">
        <EmptyState
          icon={Bot}
          title="No active question"
          description="All questions may have been submitted. Please wait while we process your interview."
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl py-8">
      <div className="mb-6 space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-muted-foreground text-sm">{interview.jobTitle}</p>
            <h1 className="text-xl font-semibold">{interview.candidate?.name}</h1>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock className="size-4" />
            <span>{formatTime(remaining)}</span>
          </div>
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-sm">
            <span>
              Question {currentQuestion.order} of {totalQuestions}
            </span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} />
        </div>
      </div>

      <Card>
        <CardHeader className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <CardTitle className="text-base leading-relaxed">{currentQuestion.question}</CardTitle>
            {showVoiceInput && voice.isSupported ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void voice.speak(currentQuestion.question)}
                disabled={voice.isSpeaking}
              >
                <Volume2 className="size-4" />
                Replay
              </Button>
            ) : null}
          </div>
          {voice.isSpeaking ? (
            <p className="text-brand text-sm">Reading question aloud…</p>
          ) : null}
        </CardHeader>
        <CardContent className="space-y-4">
          {showTextInput && showVoiceInput ? (
            <div className="flex gap-2">
              <Button
                type="button"
                variant={answerMode === "TEXT" ? "default" : "outline"}
                size="sm"
                onClick={() => setAnswerMode("TEXT")}
              >
                Type
              </Button>
              <Button
                type="button"
                variant={answerMode === "VOICE" ? "default" : "outline"}
                size="sm"
                onClick={() => setAnswerMode("VOICE")}
              >
                Voice
              </Button>
            </div>
          ) : null}

          {showTextInput && (interviewMode === "TEXT" || answerMode === "TEXT" || !showVoiceInput) ? (
            <Textarea
              placeholder="Type your answer here..."
              value={answer}
              onChange={(e) => {
                setAnswer(e.target.value)
                setAnswerMode("TEXT")
              }}
              rows={8}
              disabled={submitMutation.isPending}
            />
          ) : null}

          {showVoiceInput && (interviewMode === "VOICE" || answerMode === "VOICE") ? (
            <div className="space-y-3">
              <div className="bg-muted min-h-32 rounded-xl p-4 text-sm leading-6">
                {answer || "Tap the microphone and speak your answer…"}
              </div>
              <Button
                type="button"
                variant={voice.isListening ? "destructive" : "outline"}
                className="w-full"
                onClick={toggleListening}
                disabled={!voice.isSupported || submitMutation.isPending}
              >
                {voice.isListening ? (
                  <>
                    <MicOff className="size-4" />
                    Stop recording
                  </>
                ) : (
                  <>
                    <Mic className="size-4" />
                    Start recording
                  </>
                )}
              </Button>
              {!voice.isSupported ? (
                <p className="text-muted-foreground text-xs">
                  Voice is not supported in this browser. Use Chrome or Edge, or switch to text mode
                  if available.
                </p>
              ) : null}
            </div>
          ) : null}

          <Button
            className="w-full"
            onClick={() =>
              submitMutation.mutate({
                questionOrder: currentQuestion.order,
                answer: answer.trim(),
                answerMode: answerMode === "VOICE" ? "VOICE" : "TEXT",
              })
            }
            disabled={!answer.trim() || submitMutation.isPending || voice.isListening}
          >
            {currentQuestion.order === totalQuestions ? "Submit & Finish" : "Submit Answer"}
          </Button>
        </CardContent>
      </Card>

      {answeredCount > 0 ? (
        <div className="mt-6 space-y-3">
          <h2 className="text-muted-foreground text-sm font-medium">Previous answers</h2>
          {interview.questions
            .filter((q) => q.submittedAt && q.order !== currentQuestion.order)
            .map((q) => (
              <Card key={q.id}>
                <CardContent className="py-4 text-sm">
                  <p className="text-muted-foreground mb-1">Q{q.order}</p>
                  <p className="mb-2 font-medium">{q.question}</p>
                  <p className="text-muted-foreground whitespace-pre-wrap">{q.candidateAnswer}</p>
                </CardContent>
              </Card>
            ))}
        </div>
      ) : null}
    </div>
  )
}

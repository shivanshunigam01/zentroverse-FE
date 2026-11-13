import { z } from "zod"

import {
  INTERVIEW_DECISIONS,
  INTERVIEW_DURATION_MAX,
  INTERVIEW_DURATION_MIN,
  INTERVIEW_SCORE_MAX,
  INTERVIEW_SCORE_MIN,
  INTERVIEW_STATUSES,
  INTERVIEW_TYPES,
} from "@hr/constants/interviews"

const score = z.coerce.number().min(INTERVIEW_SCORE_MIN).max(INTERVIEW_SCORE_MAX)

export const interviewFormSchema = z.object({
  submissionId: z.string().min(1, "Select a submission"),
  round: z.coerce.number().int().min(1).max(20),
  interviewType: z.enum(INTERVIEW_TYPES),
  scheduledAt: z.string().min(1, "Schedule a date and time"),
  duration: z.coerce.number().int().min(INTERVIEW_DURATION_MIN).max(INTERVIEW_DURATION_MAX),
  interviewers: z.array(z.string()).optional(),
  status: z.enum(INTERVIEW_STATUSES),
  feedback: z.object({
    technicalScore: score,
    communicationScore: score,
    cultureFitScore: score,
    leadershipScore: score,
    compensationFit: score,
    joiningRisk: score,
    comments: z.string().max(4000).optional(),
  }),
  decision: z.union([z.enum(INTERVIEW_DECISIONS), z.literal("")]),
  nextAction: z.string().max(500).optional(),
  nextActionDeadline: z.string().optional(),
})

export type InterviewFormValues = z.infer<typeof interviewFormSchema>

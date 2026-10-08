import { z } from "zod"

import {
  FOLLOW_UP_CANDIDATE_STATUSES,
  FOLLOW_UP_RISK_LEVELS,
  FOLLOW_UP_TYPES,
  JOINING_PROBABILITY_MAX,
  JOINING_PROBABILITY_MIN,
} from "@hr/constants/follow-ups"

export const followUpFormSchema = z
  .object({
    offerId: z.string().min(1, "Select an offer"),
    followUpDate: z.string().min(1, "Enter the follow-up date"),
    followUpType: z.enum(FOLLOW_UP_TYPES),
    candidateStatus: z.enum(FOLLOW_UP_CANDIDATE_STATUSES),
    joiningProbability: z.coerce
      .number()
      .min(JOINING_PROBABILITY_MIN)
      .max(JOINING_PROBABILITY_MAX),
    riskLevel: z.enum(FOLLOW_UP_RISK_LEVELS),
    remarks: z.string().max(4000).optional(),
    nextFollowUpDate: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.nextFollowUpDate && value.followUpDate && value.nextFollowUpDate < value.followUpDate) {
      ctx.addIssue({
        code: "custom",
        path: ["nextFollowUpDate"],
        message: "Next follow-up cannot be before this follow-up date",
      })
    }
  })

export type FollowUpFormValues = z.infer<typeof followUpFormSchema>

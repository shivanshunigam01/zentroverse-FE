import { z } from "zod"

import {
  GUARANTEE_MILESTONE_STATUSES,
  RETENTION_STATUSES,
} from "@hr/constants/guarantees"

const milestoneSchema = z.object({
  status: z.enum(GUARANTEE_MILESTONE_STATUSES),
  completedAt: z.string().optional(),
  clientFeedback: z.string().max(4000).optional(),
  candidateFeedback: z.string().max(4000).optional(),
})

export const guaranteeFormSchema = z
  .object({
    joiningId: z.string().min(1, "Select a joining"),
    guaranteeStartDate: z.string().min(1, "Enter the guarantee start date"),
    guaranteeEndDate: z.string().min(1, "Enter the guarantee end date"),
    milestone30: milestoneSchema,
    milestone60: milestoneSchema,
    milestone90: milestoneSchema,
    retentionStatus: z.enum(RETENTION_STATUSES),
  })
  .superRefine((value, ctx) => {
    if (value.guaranteeEndDate < value.guaranteeStartDate) {
      ctx.addIssue({
        code: "custom",
        path: ["guaranteeEndDate"],
        message: "Guarantee end date cannot be before the start date",
      })
    }
  })

export type GuaranteeFormValues = z.infer<typeof guaranteeFormSchema>

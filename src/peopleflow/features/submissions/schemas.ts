import { z } from "zod"

import {
  SUBMISSION_DUPLICATE_STATUSES,
  SUBMISSION_STATUSES,
} from "@hr/constants/submissions"

export const submissionFormSchema = z
  .object({
    candidateId: z.string().min(1, "Select a candidate"),
    mandateId: z.string().min(1, "Select a mandate"),
    clientId: z.string().optional(),
    evaluationId: z.string().optional(),
    submittedBy: z.string().optional(),
    submittedAt: z.string().optional(),
    ownershipStartDate: z.string().optional(),
    ownershipEndDate: z.string().optional(),
    fitReason1: z.string().max(240).optional(),
    fitReason2: z.string().max(240).optional(),
    fitReason3: z.string().max(240).optional(),
    risksGaps: z.string().max(4000).optional(),
    clientAcknowledgement: z.boolean(),
    acknowledgementDate: z.string().optional(),
    duplicateStatus: z.enum(SUBMISSION_DUPLICATE_STATUSES),
    duplicateEvidence: z.string().max(4000).optional(),
    status: z.enum(SUBMISSION_STATUSES),
    remarks: z.string().max(4000).optional(),
  })
  .superRefine((value, ctx) => {
    if (
      value.ownershipStartDate &&
      value.ownershipEndDate &&
      value.ownershipEndDate < value.ownershipStartDate
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["ownershipEndDate"],
        message: "Ownership end cannot be before the start date",
      })
    }
    const reasons = [value.fitReason1, value.fitReason2, value.fitReason3]
      .map((item) => item?.trim())
      .filter(Boolean)
    if (reasons.length < 1) {
      ctx.addIssue({
        code: "custom",
        path: ["fitReason1"],
        message: "Enter at least one fit reason",
      })
    }
  })

export type SubmissionFormValues = z.infer<typeof submissionFormSchema>

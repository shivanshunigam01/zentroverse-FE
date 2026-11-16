import { z } from "zod"

import {
  CANDIDATE_CONSENT_METHODS,
  CANDIDATE_CONSENT_PURPOSES,
} from "@hr/constants/candidates"

export const consentFormSchema = z.object({
  candidateId: z.string().min(1, "Select a candidate"),
  mandateId: z.string().min(1, "Select a mandate"),
  consentGiven: z.boolean(),
  consentStatement: z.string().trim().min(10, "Record the wording shared with the candidate").max(2000),
  candidateConfirmed: z.boolean(),
  consentDate: z.string().optional(),
  consentMethod: z.enum(CANDIDATE_CONSENT_METHODS),
  consentPurpose: z.enum(CANDIDATE_CONSENT_PURPOSES),
  consentDocumentUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .refine((value) => !value || /^https?:\/\//i.test(value), {
      message: "Enter a URL starting with http:// or https://",
    }),
  expiryDate: z.string().optional(),
}).superRefine((value, ctx) => {
  if (value.consentGiven && !value.candidateConfirmed) {
    ctx.addIssue({ code: "custom", path: ["candidateConfirmed"], message: "Confirm the candidate gave consent before recording it" })
  }
})

export type ConsentFormValues = z.infer<typeof consentFormSchema>

import { z } from "zod"

import {
  CANDIDATE_CONSENT_METHODS,
  CANDIDATE_CONSENT_PURPOSES,
} from "@hr/constants/candidates"

export const consentFormSchema = z.object({
  candidateId: z.string().min(1, "Select a candidate"),
  mandateId: z.string().min(1, "Select a mandate"),
  consentGiven: z.boolean(),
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
})

export type ConsentFormValues = z.infer<typeof consentFormSchema>

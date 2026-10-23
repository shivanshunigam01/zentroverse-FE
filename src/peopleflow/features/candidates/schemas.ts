import { z } from "zod"

import { CANDIDATE_SOURCES, CANDIDATE_STATUSES } from "@hr/constants/candidates"

export const candidateFormSchema = z
  .object({
    firstName: z.string().trim().min(1, "Enter a first name").max(80),
    lastName: z.string().trim().min(1, "Enter a last name").max(80),
    email: z.string().email("Enter a valid email"),
    phone: z.string().trim().max(30).optional(),
    resumeUrl: z
      .string()
      .trim()
      .max(500)
      .optional()
      .refine((value) => !value || /^https?:\/\//i.test(value), {
        message: "Enter a URL starting with http:// or https://",
      }),
    currentCompany: z.string().trim().max(160).optional(),
    currentDesignation: z.string().trim().max(160).optional(),
    totalExperience: z.coerce.number().min(0).max(9999),
    relevantExperience: z.coerce.number().min(0).max(9999),
    currentCTC: z.coerce.number().min(0),
    expectedCTC: z.coerce.number().min(0),
    noticePeriod: z.string().trim().max(40).optional(),
    currentLocation: z.string().trim().max(160).optional(),
    preferredLocations: z.string().optional(),
    skills: z.string().optional(),
    qualifications: z.string().optional(),
    source: z.enum(CANDIDATE_SOURCES),
    status: z.enum(CANDIDATE_STATUSES),
  })
  .superRefine((value, ctx) => {
    if (value.relevantExperience > value.totalExperience) {
      ctx.addIssue({
        code: "custom",
        message: "Relevant experience cannot exceed total experience",
        path: ["relevantExperience"],
      })
    }
  })

export type CandidateFormValues = z.infer<typeof candidateFormSchema>

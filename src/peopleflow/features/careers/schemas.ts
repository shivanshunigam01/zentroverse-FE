import { z } from "zod"

export const careerApplySchema = z
  .object({
    firstName: z.string().trim().min(1, "Enter a first name").max(80),
    lastName: z.string().trim().min(1, "Enter a last name").max(80),
    email: z.string().email("Enter a valid email"),
    phone: z.string().trim().min(7, "Enter a phone number").max(30),
    currentCompany: z.string().trim().max(160),
    currentDesignation: z.string().trim().max(160),
    totalExperience: z.string().trim(),
    relevantExperience: z.string().trim(),
    currentCTC: z.string().trim(),
    expectedCTC: z.string().trim(),
    noticePeriod: z.string().trim().max(40),
    currentLocation: z.string().trim().max(160),
    preferredLocations: z.string().trim().max(400),
    skills: z.string().trim().max(10000),
    qualifications: z.string().trim().max(400),
    linkedInUrl: z.string().trim().max(300),
    notes: z.string().trim().max(4000),
    consent: z.boolean().refine((value) => value === true, {
      message: "Consent is required to apply",
    }),
  })
  .superRefine((value, ctx) => {
    if (value.linkedInUrl && !/^https?:\/\//i.test(value.linkedInUrl)) {
      ctx.addIssue({ code: "custom", path: ["linkedInUrl"], message: "Enter a valid URL" })
    }
  })

export type CareerApplyValues = z.infer<typeof careerApplySchema>

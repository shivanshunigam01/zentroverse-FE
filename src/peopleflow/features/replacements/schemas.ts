import { z } from "zod"

import { REPLACEMENT_REASONS, REPLACEMENT_STATUSES } from "@hr/constants/replacements"

const exclusionsSchema = z.object({
  salaryDelayed: z.boolean(),
  roleChanged: z.boolean(),
  locationChanged: z.boolean(),
  compensationChanged: z.boolean(),
  retrenchment: z.boolean(),
  redundancy: z.boolean(),
  businessClosure: z.boolean(),
  restructuring: z.boolean(),
  unsafeConditions: z.boolean(),
  clientMisconduct: z.boolean(),
  otherClientCaused: z.boolean(),
})

export const replacementFormSchema = z
  .object({
    joiningId: z.string().min(1, "Select a joining"),
    replacementReason: z.enum(REPLACEMENT_REASONS),
    replacementRequestedDate: z.string().min(1, "Enter the request date"),
    status: z.enum(REPLACEMENT_STATUSES),
    replacementCandidateId: z.string().optional(),
    closedAt: z.string().optional(),
    exclusions: exclusionsSchema,
    manualOverride: z.boolean(),
    eligibilityEvidenceUrl: z.string().trim().max(500).optional(),
    eligibilityReviewNotes: z.string().trim().max(4000).optional(),
    remarks: z.string().max(4000).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.status === "REPLACED" && !value.replacementCandidateId) {
      ctx.addIssue({
        code: "custom",
        path: ["replacementCandidateId"],
        message: "Select the replacement candidate",
      })
    }
    if (value.manualOverride && !value.eligibilityEvidenceUrl?.trim()) {
      ctx.addIssue({ code: "custom", path: ["eligibilityEvidenceUrl"], message: "Evidence is required for an eligibility exception" })
    }
    if (value.manualOverride && !value.eligibilityReviewNotes?.trim()) {
      ctx.addIssue({ code: "custom", path: ["eligibilityReviewNotes"], message: "Explain the eligibility exception" })
    }
  })

export type ReplacementFormValues = z.infer<typeof replacementFormSchema>

export const REPLACEMENT_EXCLUSION_FIELDS = [
  ["salaryDelayed", "Salary delayed"],
  ["roleChanged", "Role changed"],
  ["locationChanged", "Location changed"],
  ["compensationChanged", "Compensation changed"],
  ["retrenchment", "Retrenchment"],
  ["redundancy", "Redundancy"],
  ["businessClosure", "Business closure"],
  ["restructuring", "Restructuring"],
  ["unsafeConditions", "Unsafe conditions"],
  ["clientMisconduct", "Client misconduct"],
  ["otherClientCaused", "Other client-caused condition"],
] as const

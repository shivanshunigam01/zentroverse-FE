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
] as const

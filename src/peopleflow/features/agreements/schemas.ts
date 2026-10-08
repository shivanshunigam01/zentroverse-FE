import { z } from "zod"

import { AGREEMENT_FEE_TYPES, AGREEMENT_STATUSES } from "@hr/constants/agreements"

export const GST_SPLIT_MODES = ["CGST_SGST", "IGST", "NONE"] as const

export const agreementFormSchema = z
  .object({
    clientId: z.string().min(1, "Select a client"),
    effectiveDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter an effective date"),
    expiryDate: z.string().optional(),
    signedDate: z.string().optional(),
    recruitmentFee: z.coerce.number().min(0),
    feeType: z.enum(AGREEMENT_FEE_TYPES),
    paymentTermsDays: z.coerce.number().int().min(0).max(365),
    gstRatePercent: z.coerce.number().min(0).max(100),
    gstSplitMode: z.enum(GST_SPLIT_MODES),
    ownershipPeriodMonths: z.coerce.number().int().min(0).max(120),
    duplicateNotificationDays: z.coerce.number().int().min(0).max(365),
    replacementPeriodDays: z.coerce.number().int().min(0).max(730),
    status: z.enum(AGREEMENT_STATUSES),
    signedDocumentUrl: z
      .string()
      .trim()
      .max(500)
      .optional()
      .refine((value) => !value || /^https?:\/\//i.test(value), {
        message: "Enter a URL starting with http:// or https://",
      }),
  })
  .superRefine((value, ctx) => {
    if (value.feeType === "PERCENTAGE" && value.recruitmentFee > 100) {
      ctx.addIssue({
        code: "custom",
        message: "Percentage fee cannot exceed 100",
        path: ["recruitmentFee"],
      })
    }
    if (value.expiryDate && value.expiryDate < value.effectiveDate) {
      ctx.addIssue({
        code: "custom",
        message: "Expiry must be on or after the effective date",
        path: ["expiryDate"],
      })
    }
  })

export type AgreementFormValues = z.infer<typeof agreementFormSchema>

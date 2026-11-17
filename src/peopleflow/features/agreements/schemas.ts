import { z } from "zod"

import { AGREEMENT_FEE_TYPES, AGREEMENT_STATUSES } from "@hr/constants/agreements"

export const GST_SPLIT_MODES = ["CGST_SGST", "IGST", "NONE"] as const

export const agreementFormSchema = z
  .object({
    clientId: z.string().min(1, "Select a client"),
    agreementNumber: z.string().optional(),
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
    clientSignerName: z.string().trim().max(160).optional(),
    clientSignerTitle: z.string().trim().max(160).optional(),
    clientSignerEmail: z.union([z.string().email("Enter a valid email"), z.literal("")]).optional(),
    clientSignatureText: z.string().trim().max(160).optional(),
    clientSignatureConfirmed: z.boolean(),
    agencySignatureConfirmed: z.boolean(),
    additionalTerms: z.string().trim().max(5000).optional(),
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
    if (value.status === "ACTIVE") {
      if (!value.clientSignerName?.trim()) ctx.addIssue({ code: "custom", message: "Enter the client signatory name", path: ["clientSignerName"] })
      if (!value.clientSignerEmail?.trim()) ctx.addIssue({ code: "custom", message: "Enter the client signatory email", path: ["clientSignerEmail"] })
      if (value.clientSignatureText?.trim() !== value.clientSignerName?.trim()) ctx.addIssue({ code: "custom", message: "The client must type their full name as the signature", path: ["clientSignatureText"] })
      if (!value.clientSignatureConfirmed) ctx.addIssue({ code: "custom", message: "Confirm that the client signatory signed and agrees to use an electronic signature", path: ["clientSignatureConfirmed"] })
      if (!value.agencySignatureConfirmed) ctx.addIssue({ code: "custom", message: "Confirm that you are authorized to sign for the recruitment provider", path: ["agencySignatureConfirmed"] })
      if (!value.additionalTerms?.trim()) ctx.addIssue({ code: "custom", message: "Add the governing law, dispute forum, and any negotiated terms before signing", path: ["additionalTerms"] })
    }
  })

export type AgreementFormValues = z.infer<typeof agreementFormSchema>

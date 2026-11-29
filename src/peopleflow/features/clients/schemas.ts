import { z } from "zod"

import {
  CLIENT_KYC_STATUSES,
  CLIENT_ONBOARDING_STATUSES,
  CLIENT_STATUSES,
} from "@hr/constants/clients"

export const clientFormSchema = z.object({
  companyName: z.string().trim().min(2, "Enter a company name").max(160),
  legalEntityName: z.string().trim().max(200).optional(),
  industry: z.string().trim().max(80).optional(),
  website: z
    .string()
    .trim()
    .max(300)
    .optional()
    .refine((value) => !value || /^https?:\/\//i.test(value), {
      message: "Enter a URL starting with http:// or https://",
    }),
  GSTNumber: z
    .string()
    .trim()
    .optional()
    .transform((value) => {
      const next = value?.toUpperCase()
      return next ? next : undefined
    })
    .refine(
      (value) => !value || /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(value),
      { message: "Enter a valid GST number" }
    ),
  PANNumber: z
    .string()
    .trim()
    .optional()
    .transform((value) => {
      const next = value?.toUpperCase()
      return next ? next : undefined
    })
    .refine((value) => !value || /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(value), {
      message: "Enter a valid PAN",
    }),
  registeredAddress: z.string().trim().max(400).optional(),
  city: z.string().trim().max(80).optional(),
  state: z.string().trim().max(80).optional(),
  country: z.string().trim().max(80).optional(),
  contactPersons: z
    .array(
      z.object({
        name: z.string().trim().max(120),
        designation: z.string().trim().max(120).optional(),
        email: z.union([z.string().email("Enter a valid email"), z.literal("")]).optional(),
        phone: z.string().trim().max(30).optional(),
      })
    )
    .max(20)
    .optional()
    .superRefine((persons, ctx) => {
      persons?.forEach((person, index) => {
        const hasDetails = Boolean(person.designation || person.email || person.phone)
        if (hasDetails && !person.name) {
          ctx.addIssue({
            code: "custom",
            message: "Enter a contact name",
            path: [index, "name"],
          })
        }
      })
    }),
  status: z.enum(CLIENT_STATUSES),
  onboardingStatus: z.enum(CLIENT_ONBOARDING_STATUSES),
  KYCStatus: z.enum(CLIENT_KYC_STATUSES),
  kycEvidence: z.array(z.object({
    id: z.string().optional(),
    documentType: z.string().trim().max(100),
    fileName: z.string().trim().max(200).optional(),
    evidenceUrl: z.string().trim().max(500).refine((value) => !value || /^https?:\/\//i.test(value), {
      message: "Evidence link must use HTTP or HTTPS",
    }),
    status: z.enum(["PENDING", "VERIFIED", "REJECTED"]),
    reviewNotes: z.string().trim().max(1000).optional(),
  })).max(20).optional(),
  invoiceSubmissionProcess: z.string().trim().max(1000).optional(),
  purchaseOrderRequired: z.boolean(),
  purchaseOrderRequirements: z.string().trim().max(1000).optional(),
  vendorCode: z.string().trim().max(100).optional(),
  paymentCycleDays: z.coerce.number().int().min(0).max(365),
  authorizedSignatory: z.string().trim().max(160).optional(),
  escalationContact: z.string().trim().max(240).optional(),
  termsApproved: z.boolean(),
  termsApprovedAt: z.string().optional(),
  notes: z.string().trim().max(4000).optional(),
}).superRefine((client, ctx) => {
  if (client.onboardingStatus !== "COMPLETED") return

  const required: Array<[keyof typeof client, string]> = [
    ["invoiceSubmissionProcess", "Document the invoice submission process"],
    ["authorizedSignatory", "Enter the authorized signatory"],
    ["escalationContact", "Enter the escalation contact"],
  ]
  for (const [key, message] of required) {
    if (!String(client[key] ?? "").trim()) ctx.addIssue({ code: "custom", path: [key], message })
  }
  if (client.purchaseOrderRequired && !client.purchaseOrderRequirements?.trim()) {
    ctx.addIssue({ code: "custom", path: ["purchaseOrderRequirements"], message: "Describe the PO/vendor-code requirements" })
  }
  if (client.KYCStatus !== "VERIFIED") {
    ctx.addIssue({ code: "custom", path: ["KYCStatus"], message: "Verify KYC before completing onboarding" })
  }
  if (!client.kycEvidence?.some((evidence) => evidence.status === "VERIFIED" && evidence.evidenceUrl.trim())) {
    ctx.addIssue({ code: "custom", path: ["kycEvidence"], message: "Add at least one verified KYC evidence document" })
  }
  if (!client.termsApproved) {
    ctx.addIssue({ code: "custom", path: ["termsApproved"], message: "Confirm KYC and commercial terms approval" })
  }
})

export type ClientFormValues = z.infer<typeof clientFormSchema>

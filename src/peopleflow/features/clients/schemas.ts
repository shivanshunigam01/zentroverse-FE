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
  invoiceSubmissionProcess: z.string().trim().max(1000).optional(),
  purchaseOrderRequired: z.boolean(),
  vendorCode: z.string().trim().max(100).optional(),
  paymentCycleDays: z.coerce.number().int().min(0).max(365),
  authorizedSignatory: z.string().trim().max(160).optional(),
  escalationContact: z.string().trim().max(240).optional(),
  termsApproved: z.boolean(),
  termsApprovedAt: z.string().optional(),
  notes: z.string().trim().max(4000).optional(),
})

export type ClientFormValues = z.infer<typeof clientFormSchema>

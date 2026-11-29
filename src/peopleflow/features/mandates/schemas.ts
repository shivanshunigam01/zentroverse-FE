import { z } from "zod"

import { EMPLOYMENT_TYPES } from "@hr/constants/employees"
import {
  MANDATE_FEE_TYPES,
  MANDATE_PRIORITIES,
  MANDATE_STATUSES,
  MANDATE_WORK_MODES,
} from "@hr/constants/mandates"

export const mandateFormSchema = z
  .object({
    clientId: z.string().min(1, "Select a client"),
    agreementId: z.string().min(1, "Select an agreement"),
    clientApprovalName: z.string().trim().max(160).optional(),
    clientApprovalTitle: z.string().trim().max(160).optional(),
    clientApprovalEmail: z.union([z.string().email("Enter a valid email"), z.literal("")]).optional(),
    clientApprovalDate: z.string().optional(),
    clientApprovalEvidenceUrl: z.string().trim().max(500).optional().refine((value) => !value || /^https?:\/\//i.test(value), "Enter a signed approval or written authorization URL"),
    clientApprovalTypedName: z.string().trim().max(160).optional(),
    clientApprovalConfirmed: z.boolean(),
    position: z.string().trim().min(2, "Enter a position").max(160),
    department: z.string().trim().max(120).optional(),
    employmentType: z.enum(EMPLOYMENT_TYPES),
    vacancies: z.coerce.number().int().min(1).max(999),
    location: z.string().trim().max(160).optional(),
    workMode: z.enum(MANDATE_WORK_MODES),
    reportingTo: z.string().trim().max(160).optional(),
    experienceMin: z.coerce.number().min(0).max(50),
    experienceMax: z.coerce.number().min(0).max(50),
    salaryMin: z.coerce.number().min(0),
    salaryMax: z.coerce.number().min(0),
    salaryCurrency: z.string().trim().max(8),
    fixedPercent: z.coerce.number().min(0).max(100).nullable(),
    variablePercent: z.coerce.number().min(0).max(100).nullable(),
    teamSize: z.string().trim().max(120).optional(),
    travelRequirement: z.string().trim().max(240).optional(),
    workingDaysHours: z.string().trim().max(240).optional(),
    qualifications: z.string().optional(),
    skills: z.string().optional(),
    mustHaveSkills: z.string().optional(),
    preferredSkills: z.string().optional(),
    responsibilities: z.string().optional(),
    criticalRequirements: z.string().optional(),
    interviewProcess: z.string().optional(),
    assignedRecruiters: z.array(z.string()).optional(),
    recruitmentFee: z.coerce.number().min(0),
    feeType: z.enum(MANDATE_FEE_TYPES),
    replacementPeriodDays: z.coerce.number().int().min(0).max(730),
    paymentTermsDays: z.coerce.number().int().min(0).max(365),
    targetJoiningDate: z.string().optional(),
    exclusivity: z.boolean(),
    priority: z.enum(MANDATE_PRIORITIES),
    status: z.enum(MANDATE_STATUSES),
    isPublic: z.boolean(),
  })
  .superRefine((value, ctx) => {
    if (value.experienceMax < value.experienceMin) {
      ctx.addIssue({
        code: "custom",
        message: "Maximum experience must be at least the minimum",
        path: ["experienceMax"],
      })
    }
    if (value.salaryMax < value.salaryMin) {
      ctx.addIssue({
        code: "custom",
        message: "Maximum salary must be at least the minimum",
        path: ["salaryMax"],
      })
    }
    if (value.feeType === "PERCENTAGE" && value.recruitmentFee > 100) {
      ctx.addIssue({
        code: "custom",
        message: "Percentage fee cannot exceed 100",
        path: ["recruitmentFee"],
      })
    }
    if (value.status === "APPROVED" || value.status === "OPEN") {
      if (!value.clientApprovalName?.trim()) ctx.addIssue({ code: "custom", message: "Enter the client approver's name", path: ["clientApprovalName"] })
      if (!value.clientApprovalEmail?.trim()) ctx.addIssue({ code: "custom", message: "Enter the client approver's email", path: ["clientApprovalEmail"] })
      if (!value.clientApprovalDate) ctx.addIssue({ code: "custom", message: "Record the approval date", path: ["clientApprovalDate"] })
      if (!value.clientApprovalEvidenceUrl?.trim()) ctx.addIssue({ code: "custom", message: "Add the signed approval or written authorization link", path: ["clientApprovalEvidenceUrl"] })
      if (value.clientApprovalName?.trim() !== value.clientApprovalTypedName?.trim()) ctx.addIssue({ code: "custom", message: "Type the client's full name to confirm the recorded sign-off", path: ["clientApprovalTypedName"] })
      if (!value.clientApprovalConfirmed) ctx.addIssue({ code: "custom", message: "Confirm the client approved these role and commercial details", path: ["clientApprovalConfirmed"] })
    }
  })

export type MandateFormValues = z.infer<typeof mandateFormSchema>

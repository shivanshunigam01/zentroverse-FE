import { z } from "zod"

import { EMPLOYMENT_TYPES } from "@hr/constants/employees"
import { JOB_STATUSES } from "@hr/constants/recruitment"

export const jobFormSchema = z.object({
  title: z.string().trim().min(2, "Enter a job title").max(120),
  departmentId: z.string(),
  location: z.string().trim().max(120),
  employmentType: z.enum(EMPLOYMENT_TYPES),
  description: z.string().trim().max(8000),
  status: z.enum(JOB_STATUSES),
})

export type JobFormValues = z.infer<typeof jobFormSchema>

export const applyFormSchema = z
  .object({
    jobId: z.string().min(1, "Select a job"),
    candidateId: z.string(),
    name: z.string().trim().max(120),
    email: z.string().trim(),
    phone: z.string().trim().max(30),
    resume: z.string().trim().max(500),
    experience: z.string().trim(),
    skills: z.string().trim().max(10000),
    notes: z.string().trim().max(4000),
  })
  .superRefine((value, ctx) => {
    if (value.candidateId) return
    if (value.name.trim().length < 2) {
      ctx.addIssue({ code: "custom", path: ["name"], message: "Enter a name" })
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email.trim())) {
      ctx.addIssue({ code: "custom", path: ["email"], message: "Enter a valid email" })
    }
  })

export type ApplyFormValues = z.infer<typeof applyFormSchema>

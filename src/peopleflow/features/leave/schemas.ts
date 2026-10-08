import { z } from "zod"

const dateOnly = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date")

export const applyLeaveSchema = z
  .object({
    leaveTypeId: z.string().min(1, "Select a leave type"),
    startDate: dateOnly,
    endDate: dateOnly,
    reason: z.string().trim().min(4, "Enter a short reason").max(500),
    attachment: z
      .string()
      .trim()
      .max(500)
      .refine((value) => !value || /^https?:\/\//i.test(value) || value.startsWith("/"), {
        message: "Enter a valid file URL",
      }),
  })
  .refine((value) => value.startDate <= value.endDate, {
    message: "End date must be on or after the start date",
    path: ["endDate"],
  })

export type ApplyLeaveValues = z.infer<typeof applyLeaveSchema>

export const leaveTypeFormSchema = z.object({
  name: z.string().trim().min(2, "Enter a leave type name").max(80),
  code: z
    .string()
    .trim()
    .min(2, "Enter a code")
    .max(20)
    .regex(/^[A-Za-z0-9_-]+$/, "Use letters, numbers, dashes, or underscores"),
  maxDays: z.coerce.number().int().min(0).max(365),
  isPaid: z.boolean(),
})

export type LeaveTypeFormValues = z.infer<typeof leaveTypeFormSchema>

export const decideLeaveSchema = z.object({
  comment: z.string().trim().max(400),
})

export type DecideLeaveValues = z.infer<typeof decideLeaveSchema>

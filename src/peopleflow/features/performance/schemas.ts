import { z } from "zod"

import { GOAL_STATUSES, PERFORMANCE_RATINGS } from "@hr/constants/performance"

export const goalFormSchema = z.object({
  title: z.string().trim().min(2, "Enter a goal title").max(160),
  description: z.string().trim().max(2000),
  deadline: z
    .string()
    .trim()
    .refine((value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value), "Choose a date"),
  progress: z.coerce.number().min(0).max(100),
  status: z.enum(GOAL_STATUSES),
})

export type GoalFormValues = z.infer<typeof goalFormSchema>

export const reviewFormSchema = z.object({
  reviewPeriod: z
    .string()
    .trim()
    .regex(/^\d{4}-Q[1-4]$/, "Choose a review period"),
  rating: z.coerce
    .number()
    .int()
    .refine((value) => (PERFORMANCE_RATINGS as readonly number[]).includes(value), "Choose a rating from 1 to 5"),
  strengths: z.string().trim().max(2000),
  improvements: z.string().trim().max(2000),
  feedback: z.string().trim().max(4000),
})

export type ReviewFormValues = z.infer<typeof reviewFormSchema>

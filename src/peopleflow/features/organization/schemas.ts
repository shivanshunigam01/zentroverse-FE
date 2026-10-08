import { z } from "zod"

import { COMPANY_SIZES, DATE_FORMATS, WEEKDAYS } from "@hr/constants/organization"

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

export const organizationFormSchema = z
  .object({
    name: z.string().trim().min(2, "Enter an organization name").max(120),
    logo: z
      .string()
      .trim()
      .max(500)
      .refine((value) => !value || /^https?:\/\//i.test(value) || value.startsWith("/"), {
        message: "Enter a valid logo URL",
      }),
    industry: z.string().trim().max(80),
    companySize: z.union([z.enum(COMPANY_SIZES), z.literal("")]),
    email: z.union([z.string().email("Enter a valid email"), z.literal("")]),
    phone: z.string().trim().max(30),
    address: z.object({
      line1: z.string().trim().max(160),
      line2: z.string().trim().max(160),
      city: z.string().trim().max(80),
      state: z.string().trim().max(80),
      postalCode: z.string().trim().max(20),
      country: z.string().trim().max(80),
    }),
    timezone: z.string().trim().min(1, "Select a timezone").max(80),
    workingDays: z.array(z.enum(WEEKDAYS)).min(1, "Select at least one working day"),
    workingHours: z.object({
      start: z.string().regex(TIME_PATTERN, "Use HH:mm, for example 09:00"),
      end: z.string().regex(TIME_PATTERN, "Use HH:mm, for example 18:00"),
    }),
    settings: z.object({
      dateFormat: z.enum(DATE_FORMATS),
      weekStartsOn: z.enum(["monday", "sunday"]),
    }),
  })
  .refine((value) => value.workingHours.start < value.workingHours.end, {
    message: "Working hours must end after they start",
    path: ["workingHours", "end"],
  })

export type OrganizationFormValues = z.infer<typeof organizationFormSchema>

export const departmentFormSchema = z.object({
  name: z.string().trim().min(2, "Enter a department name").max(80),
  code: z
    .string()
    .trim()
    .min(2, "Enter a code")
    .max(20)
    .regex(/^[A-Za-z0-9_-]+$/, "Use letters, numbers, dashes, or underscores"),
  description: z.string().trim().max(400),
  headId: z.string(),
  isActive: z.boolean(),
})

export type DepartmentFormValues = z.infer<typeof departmentFormSchema>

export const designationFormSchema = z.object({
  title: z.string().trim().min(2, "Enter a designation title").max(80),
  departmentId: z.string().regex(/^[a-fA-F0-9]{24}$/, "Select a department"),
  description: z.string().trim().max(400),
  isActive: z.boolean(),
})

export type DesignationFormValues = z.infer<typeof designationFormSchema>

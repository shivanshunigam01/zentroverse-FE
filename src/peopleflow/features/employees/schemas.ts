import { z } from "zod"

import {
  EMERGENCY_RELATIONSHIPS,
  EMPLOYABLE_ROLES,
  EMPLOYMENT_STATUSES,
  EMPLOYMENT_TYPES,
  GENDERS,
  WORK_LOCATIONS,
} from "@hr/constants/employees"

const optionalId = z.string()

const dateOnly = z
  .string()
  .refine((value) => !value || /^\d{4}-\d{2}-\d{2}$/.test(value), {
    message: "Use YYYY-MM-DD",
  })

const imageUrl = z
  .string()
  .trim()
  .max(500)
  .refine((value) => !value || /^https?:\/\//i.test(value) || value.startsWith("/"), {
    message: "Enter a valid image URL",
  })

const employeeBaseSchema = z.object({
  firstName: z.string().trim().min(1, "Enter a first name").max(80),
  lastName: z.string().trim().min(1, "Enter a last name").max(80),
  email: z.string().email("Enter a valid work email"),
  role: z.enum(EMPLOYABLE_ROLES),
  profileImage: imageUrl,
  phone: z.string().trim().max(30),
  dateOfBirth: dateOnly,
  gender: z.union([z.enum(GENDERS), z.literal("")]),
  address: z.object({
    line1: z.string().trim().max(160),
    line2: z.string().trim().max(160),
    city: z.string().trim().max(80),
    state: z.string().trim().max(80),
    postalCode: z.string().trim().max(20),
    country: z.string().trim().max(80),
  }),
  departmentId: optionalId,
  designationId: optionalId,
  managerId: optionalId,
  joiningDate: dateOnly,
  employmentType: z.enum(EMPLOYMENT_TYPES),
  employmentStatus: z.enum(EMPLOYMENT_STATUSES),
  workLocation: z.enum(WORK_LOCATIONS),
  emergencyName: z.string().trim().max(120),
  emergencyRelationship: z.union([z.enum(EMERGENCY_RELATIONSHIPS), z.literal("")]),
  emergencyPhone: z.string().trim().max(30),
})

export const employeeFormSchema = employeeBaseSchema.extend({
  password: z.string(),
})

export type EmployeeFormValues = z.infer<typeof employeeFormSchema>

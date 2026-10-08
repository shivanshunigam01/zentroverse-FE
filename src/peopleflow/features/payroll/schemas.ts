import { z } from "zod"

const moneyInput = z
  .string()
  .trim()
  .min(1, "Enter an amount")
  .refine((value) => Number.isFinite(Number(value)), "Enter a valid amount")
  .refine((value) => Number(value) >= 0, "Must be 0 or more")
  .refine((value) => Number(value) <= 10_000_000, "Amount is too large")

export const salaryStructureFormSchema = z.object({
  employeeId: z.string().min(1, "Select an employee"),
  basicSalary: moneyInput,
  hra: moneyInput,
  allowances: moneyInput,
  bonus: moneyInput,
  deductions: moneyInput,
  effectiveFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"),
})

export type SalaryStructureFormValues = z.infer<typeof salaryStructureFormSchema>

export function moneyToNumber(value: string) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100
}

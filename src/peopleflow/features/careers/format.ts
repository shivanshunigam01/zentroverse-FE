import { EMPLOYMENT_TYPE_LABELS, type EmploymentType } from "@hr/constants/employees"

export function employmentLabel(value: string) {
  return EMPLOYMENT_TYPE_LABELS[value as EmploymentType] ?? value.replaceAll("_", " ")
}

export function experienceLabel(min: number, max: number) {
  if (!min && !max) return "Experience open"
  if (min && max && min !== max) return `${min}–${max} yrs`
  return `${min || max} yrs`
}

export function salaryLabel(min: number, max: number, currency: string) {
  if (!min && !max) return "Not disclosed"
  const format = (value: number) => value.toLocaleString("en-IN")
  if (min && max && min !== max) return `${currency} ${format(min)}–${format(max)}`
  return `${currency} ${format(min || max)}`
}

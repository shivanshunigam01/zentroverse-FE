import type {
  PayrollBreakdown,
  PayrollComponentKey,
  PayrollComponentKind,
  PayrollStatus,
} from "@hr/types/payroll"

export const PAYROLL_STATUSES = ["generated", "paid"] as const satisfies readonly PayrollStatus[]

export const PAYROLL_STATUS_LABELS: Record<PayrollStatus, string> = {
  generated: "Generated",
  paid: "Paid",
}

export const PAYROLL_CURRENCY = "INR"

export const PAYROLL_CURRENCY_LOCALE = "en-IN"

export const PAYROLL_TIMEZONE = "Asia/Kolkata"

export const MONTH_LABELS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const

export const EARNING_COMPONENTS = [
  { key: "basicSalary", label: "Basic salary", kind: "earning" },
  { key: "hra", label: "House rent allowance", kind: "earning" },
  { key: "allowances", label: "Allowances", kind: "earning" },
  { key: "bonus", label: "Bonus", kind: "earning" },
] as const satisfies readonly {
  key: PayrollComponentKey
  label: string
  kind: PayrollComponentKind
}[]

export const DEDUCTION_COMPONENTS = [
  { key: "deductions", label: "Deductions", kind: "deduction" },
] as const satisfies readonly {
  key: PayrollComponentKey
  label: string
  kind: PayrollComponentKind
}[]

export const PAYROLL_COMPONENTS = [...EARNING_COMPONENTS, ...DEDUCTION_COMPONENTS]

export function payrollStatusTone(status: PayrollStatus) {
  if (status === "paid") return "success" as const
  return "brand" as const
}

export function roundMoney(value: number) {
  if (!Number.isFinite(value)) return 0
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function computePayroll(amounts: Partial<Record<PayrollComponentKey, number>>): PayrollBreakdown {
  const lines = PAYROLL_COMPONENTS.map((component) => ({
    key: component.key,
    label: component.label,
    kind: component.kind,
    amount: roundMoney(Number(amounts[component.key] ?? 0)),
  }))
  const earnings = lines.filter((line) => line.kind === "earning")
  const deductions = lines.filter((line) => line.kind === "deduction")
  const grossSalary = roundMoney(earnings.reduce((sum, line) => sum + line.amount, 0))
  const totalDeductions = roundMoney(deductions.reduce((sum, line) => sum + line.amount, 0))
  const netSalary = roundMoney(Math.max(0, grossSalary - totalDeductions))

  return { lines, earnings, deductions, grossSalary, totalDeductions, netSalary }
}

export function formatMoney(amount: number, currency = PAYROLL_CURRENCY) {
  return new Intl.NumberFormat(PAYROLL_CURRENCY_LOCALE, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function todayKey() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: PAYROLL_TIMEZONE }).format(new Date())
}

export function currentPayrollPeriod() {
  const [year, month] = todayKey().split("-").map(Number)
  return { year: year ?? new Date().getFullYear(), month: month ?? 1 }
}

export function periodLabel(year: number, month: number) {
  return new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)))
}

export function yearOptions(around = currentPayrollPeriod().year) {
  return [around - 2, around - 1, around, around + 1]
}

export function formatAddress(address: {
  line1: string
  line2: string
  city: string
  state: string
  postalCode: string
  country: string
}) {
  return [address.line1, address.line2, address.city, address.state, address.postalCode, address.country]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ")
}

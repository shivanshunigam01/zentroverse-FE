export type PayrollStatus = "generated" | "paid"

export type PayrollComponentKind = "earning" | "deduction"

export type PayrollComponentKey =
  | "basicSalary"
  | "hra"
  | "allowances"
  | "bonus"
  | "deductions"

export type PayrollLine = {
  key: string
  label: string
  amount: number
  kind?: PayrollComponentKind
}

export type PayrollBreakdown = {
  lines: Array<PayrollLine & { kind: PayrollComponentKind }>
  earnings: PayrollLine[]
  deductions: PayrollLine[]
  grossSalary: number
  totalDeductions: number
  netSalary: number
}

export type PayrollEmployee = {
  id: string
  name: string
  initials: string
  profileImage: string
  employeeCode: string
  department: string | null
  designation: string | null
}

export type SalaryStructure = {
  id: string
  organizationId: string
  employeeId: string
  employee: PayrollEmployee | null
  basicSalary: number
  hra: number
  allowances: number
  bonus: number
  deductions: number
  effectiveFrom: string
  effectiveFromLabel: string
  breakdown: PayrollBreakdown
  createdAt: string
  updatedAt: string
}

export type SalaryStructureWriteInput = {
  employeeId: string
  basicSalary: number
  hra: number
  allowances: number
  bonus: number
  deductions: number
  effectiveFrom: string
}

export type PayrollRun = {
  id: string
  organizationId: string
  employeeId: string
  employee: PayrollEmployee | null
  salaryStructureId: string | null
  month: number
  year: number
  periodLabel: string
  currency: string
  earnings: PayrollLine[]
  deductions: PayrollLine[]
  grossSalary: number
  totalDeductions: number
  netSalary: number
  status: PayrollStatus
  generatedAt: string
  generatedLabel: string
  paidAt: string | null
  paidLabel: string | null
  createdAt: string
  updatedAt: string
}

export type PayrollSummary = {
  employees: number
  generated: number
  paid: number
  gross: number
  net: number
}

export type PayrollListQuery = {
  search?: string
  employeeId?: string
  month?: number
  year?: number
  status?: PayrollStatus
  page?: number
  limit?: number
}

export type PayrollList = {
  items: PayrollRun[]
  summary: PayrollSummary
  month: number | null
  year: number | null
  periodLabel: string | null
  currency: string
  page: number
  limit: number
  total: number
  totalPages: number
}

export type StructureListQuery = {
  search?: string
  employeeId?: string
  page?: number
  limit?: number
}

export type StructureList = {
  items: SalaryStructure[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export type PayrollPreview = {
  employee: PayrollEmployee
  month: number
  year: number
  periodLabel: string
  currency: string
  structure: {
    id: string
    effectiveFrom: string
    basicSalary: number
    hra: number
    allowances: number
    bonus: number
    deductions: number
  }
  breakdown: PayrollBreakdown
  existingPayrollId: string | null
  existingStatus: PayrollStatus | null
}

export type GeneratePayrollInput = {
  month: number
  year: number
  employeeIds?: string[]
}

export type GeneratePayrollResult = {
  created: number
  skippedDuplicates: number
  skippedNoStructure: number
  skippedInactive: number
  month: number
  year: number
  periodLabel: string
  items: PayrollRun[]
}

export type PayslipOrganization = {
  name: string
  email: string
  phone: string
  logo: string
  address: {
    line1: string
    line2: string
    city: string
    state: string
    postalCode: string
    country: string
  }
}

export type Payslip = {
  payroll: PayrollRun
  organization: PayslipOrganization
}

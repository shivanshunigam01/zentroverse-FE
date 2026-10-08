import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type {
  GeneratePayrollInput,
  GeneratePayrollResult,
  PayrollList,
  PayrollListQuery,
  PayrollPreview,
  PayrollRun,
  Payslip,
  SalaryStructure,
  SalaryStructureWriteInput,
  StructureList,
  StructureListQuery,
} from "@hr/types/payroll"

export const payrollKeys = {
  all: ["payroll"] as const,
  list: (query: PayrollListQuery) => ["payroll", "list", query] as const,
  detail: (id: string) => ["payroll", id] as const,
  payslip: (id: string) => ["payroll", "payslip", id] as const,
  preview: (query: { employeeId: string; month: number; year: number }) =>
    ["payroll", "preview", query] as const,
  structures: (query: StructureListQuery) => ["payroll", "structures", query] as const,
  structure: (id: string) => ["payroll", "structure", id] as const,
}

export async function listPayrolls(query: PayrollListQuery = {}) {
  return apiClient<PayrollList>(`/payroll${toQueryString(query)}`)
}

export async function getPayroll(id: string) {
  return apiClient<PayrollRun>(`/payroll/${id}`)
}

export async function previewPayroll(query: { employeeId: string; month: number; year: number }) {
  return apiClient<PayrollPreview>(`/payroll/preview${toQueryString(query)}`)
}

export async function generatePayroll(body: GeneratePayrollInput) {
  return apiClient<GeneratePayrollResult>("/payroll/generate", { method: "POST", body })
}

export async function markPayrollPaid(id: string) {
  return apiClient<PayrollRun>(`/payroll/${id}/pay`, { method: "POST" })
}

export async function getPayslip(id: string) {
  return apiClient<Payslip>(`/payroll/${id}/payslip`)
}

export async function listSalaryStructures(query: StructureListQuery = {}) {
  return apiClient<StructureList>(`/payroll/structures${toQueryString(query)}`)
}

export async function getSalaryStructure(id: string) {
  return apiClient<SalaryStructure>(`/payroll/structures/${id}`)
}

export async function createSalaryStructure(body: SalaryStructureWriteInput) {
  return apiClient<SalaryStructure>("/payroll/structures", { method: "POST", body })
}

export async function updateSalaryStructure(id: string, body: Partial<SalaryStructureWriteInput>) {
  return apiClient<SalaryStructure>(`/payroll/structures/${id}`, { method: "PATCH", body })
}

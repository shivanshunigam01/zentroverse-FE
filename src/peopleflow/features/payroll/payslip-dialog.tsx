"use client"

import { useQuery } from "@tanstack/react-query"
import { Printer } from "lucide-react"

import { StatusBadge } from "@hr/components/shared/status-badge"
import { Button } from "@hr/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@hr/components/ui/dialog"
import {
  formatAddress,
  PAYROLL_STATUS_LABELS,
  payrollStatusTone,
} from "@hr/constants/payroll"
import { SalaryBreakdown } from "@hr/features/payroll/salary-breakdown"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { LoadingState } from "@hr/components/shared/loading-state"
import { getErrorMessage } from "@hr/services/http"
import { getPayslip, payrollKeys } from "@hr/services/payroll"

export function PayslipDialog({
  payrollId,
  open,
  onOpenChange,
}: {
  payrollId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const query = useQuery({
    queryKey: payrollKeys.payslip(payrollId ?? ""),
    queryFn: () => getPayslip(payrollId!),
    enabled: open && Boolean(payrollId),
  })

  const payslip = query.data
  const payroll = payslip?.payroll
  const organization = payslip?.organization

  function printPayslip() {
    window.print()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg" className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Payslip preview</DialogTitle>
          <DialogDescription>
            {payroll ? `${payroll.employee?.name ?? "Employee"} · ${payroll.periodLabel}` : "Salary slip"}
          </DialogDescription>
        </DialogHeader>

        {query.isLoading ? <LoadingState label="Loading payslip" /> : null}
        {query.isError ? (
          <QueryErrorState
            title="Could not load payslip"
            message={getErrorMessage(query.error, "Unable to load this payslip")}
            onRetry={() => void query.refetch()}
          />
        ) : null}

        {payroll && organization ? (
          <div id="payslip-preview" className="space-y-5 rounded-lg border bg-card p-5">
            <div className="flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <p className="font-heading text-lg font-semibold">{organization.name || "Organization"}</p>
                {formatAddress(organization.address) ? (
                  <p className="text-xs text-muted-foreground">{formatAddress(organization.address)}</p>
                ) : null}
                {organization.email ? (
                  <p className="text-xs text-muted-foreground">{organization.email}</p>
                ) : null}
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Payslip
                </p>
                <p className="font-heading text-base font-semibold">{payroll.periodLabel}</p>
                <div className="mt-2 flex sm:justify-end">
                  <StatusBadge
                    label={PAYROLL_STATUS_LABELS[payroll.status]}
                    tone={payrollStatusTone(payroll.status)}
                  />
                </div>
              </div>
            </div>

            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <Info label="Employee" value={payroll.employee?.name ?? "—"} />
              <Info label="Employee code" value={payroll.employee?.employeeCode ?? "—"} />
              <Info label="Department" value={payroll.employee?.department ?? "—"} />
              <Info label="Designation" value={payroll.employee?.designation ?? "—"} />
              <Info label="Generated" value={payroll.generatedLabel || "—"} />
              <Info label="Paid" value={payroll.paidLabel ?? "—"} />
            </dl>

            <SalaryBreakdown
              earnings={payroll.earnings}
              deductions={payroll.deductions}
              grossSalary={payroll.grossSalary}
              totalDeductions={payroll.totalDeductions}
              netSalary={payroll.netSalary}
            />

            <p className="text-center text-xs text-muted-foreground">
              This is a simplified payslip. Statutory tax rules are not applied.
            </p>
          </div>
        ) : null}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button type="button" disabled={!payroll} onClick={printPayslip}>
            <Printer />
            Print
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  )
}

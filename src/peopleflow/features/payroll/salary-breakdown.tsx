import { formatMoney } from "@hr/constants/payroll"
import { cn } from "@hr/lib/utils"
import type { PayrollLine } from "@hr/types/payroll"

export function SalaryBreakdown({
  earnings,
  deductions,
  grossSalary,
  totalDeductions,
  netSalary,
  className,
}: {
  earnings: PayrollLine[]
  deductions: PayrollLine[]
  grossSalary: number
  totalDeductions: number
  netSalary: number
  className?: string
}) {
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2", className)}>
      <BreakdownColumn title="Earnings" rows={earnings} totalLabel="Gross salary" total={grossSalary} />
      <BreakdownColumn
        title="Deductions"
        rows={deductions}
        totalLabel="Total deductions"
        total={totalDeductions}
        muted
      />
      <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-4 py-3 sm:col-span-2">
        <p className="text-sm font-medium">Net salary</p>
        <p className="font-number text-lg font-semibold">{formatMoney(netSalary)}</p>
      </div>
    </div>
  )
}

function BreakdownColumn({
  title,
  rows,
  totalLabel,
  total,
  muted = false,
}: {
  title: string
  rows: PayrollLine[]
  totalLabel: string
  total: number
  muted?: boolean
}) {
  return (
    <div className="rounded-lg border">
      <div className="border-b px-4 py-2.5">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{title}</p>
      </div>
      <ul className="divide-y">
        {rows.map((row) => (
          <li key={row.key} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
            <span className="text-muted-foreground">{row.label}</span>
            <span className="font-number">{formatMoney(row.amount)}</span>
          </li>
        ))}
        {rows.length === 0 ? (
          <li className="px-4 py-2.5 text-sm text-muted-foreground">None</li>
        ) : null}
      </ul>
      <div
        className={cn(
          "flex items-center justify-between border-t px-4 py-2.5 text-sm font-medium",
          muted && "text-muted-foreground"
        )}
      >
        <span>{totalLabel}</span>
        <span className="font-number">{formatMoney(total)}</span>
      </div>
    </div>
  )
}

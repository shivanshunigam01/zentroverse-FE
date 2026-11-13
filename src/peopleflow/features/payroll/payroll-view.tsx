"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Banknote, MoreHorizontal, Plus, Wallet } from "lucide-react"
import { toast } from "sonner"

import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { ConfirmDialog } from "@hr/components/shared/confirm-dialog"
import { EmptyState } from "@hr/components/shared/empty-state"
import { LoadingSkeleton } from "@hr/components/shared/loading-state"
import { StatCard } from "@hr/components/shared/stat-card"
import { StatusBadge } from "@hr/components/shared/status-badge"
import { Avatar, AvatarFallback, AvatarImage } from "@hr/components/ui/avatar"
import { getDummyAvatarUrl } from "@hr/lib/dummy-avatar"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent } from "@hr/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@hr/components/ui/dropdown-menu"
import { Input } from "@hr/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@hr/components/ui/table"
import {
  currentPayrollPeriod,
  formatMoney,
  MONTH_LABELS,
  PAYROLL_STATUS_LABELS,
  PAYROLL_STATUSES,
  payrollStatusTone,
  periodLabel,
  yearOptions,
} from "@hr/constants/payroll"
import { PERMISSIONS } from "@hr/constants/permissions"
import { useListParams } from "@hr/features/organization/list-filters"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { PayslipDialog } from "@hr/features/payroll/payslip-dialog"
import { SalaryBreakdown } from "@hr/features/payroll/salary-breakdown"
import { SalaryStructureDialog } from "@hr/features/payroll/salary-structure-dialog"
import { useAccess } from "@hr/hooks/use-access"
import { dashboardKeys } from "@hr/services/dashboard"
import { getErrorMessage } from "@hr/services/http"
import {
  generatePayroll,
  listPayrolls,
  markPayrollPaid,
  payrollKeys,
} from "@hr/services/payroll"
import type { PayrollRun, PayrollStatus } from "@hr/types/payroll"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@hr/components/ui/dialog"

function parseStatus(value: string | null): PayrollStatus | undefined {
  return PAYROLL_STATUSES.includes(value as PayrollStatus) ? (value as PayrollStatus) : undefined
}

function parseMonth(value: string | null, fallback: number) {
  const month = Number(value)
  return month >= 1 && month <= 12 ? month : fallback
}

function parseYear(value: string | null, fallback: number) {
  const year = Number(value)
  return year >= 2000 && year <= 2100 ? year : fallback
}

export function PayrollRuns({
  employeeId,
  structureOpen: structureOpenProp,
  onStructureOpenChange,
}: {
  employeeId?: string
  structureOpen?: boolean
  onStructureOpenChange?: (open: boolean) => void
} = {}) {
  const queryClient = useQueryClient()
  const searchParams = useSearchParams()
  const { replaceParams, setPage } = useListParams()
  const { can } = useAccess()
  const canManage = can(PERMISSIONS.PAYROLL_MANAGE)
  const canOrg = can(PERMISSIONS.PAYROLL_READ) || canManage
  const personal = !employeeId && !canOrg
  const embedded = Boolean(employeeId)
  const history = embedded || personal
  const period = currentPayrollPeriod()

  const [search, setSearch] = useState(embedded ? "" : (searchParams.get("q") ?? ""))
  const [appliedSearch, setAppliedSearch] = useState("")
  const [localPage, setLocalPage] = useState(1)
  const [localYear, setLocalYear] = useState(period.year)
  const [localStatus, setLocalStatus] = useState<PayrollStatus | undefined>()
  const [internalStructureOpen, setInternalStructureOpen] = useState(false)
  const structureOpen = structureOpenProp ?? internalStructureOpen
  const setStructureOpen = onStructureOpenChange ?? setInternalStructureOpen
  const [confirmGenerate, setConfirmGenerate] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [paying, setPaying] = useState<PayrollRun | null>(null)
  const [markingPaid, setMarkingPaid] = useState(false)
  const [breakdown, setBreakdown] = useState<PayrollRun | null>(null)
  const [payslipId, setPayslipId] = useState<string | null>(null)

  const urlPage = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)
  const urlQ = searchParams.get("q") ?? undefined
  const urlMonth = parseMonth(searchParams.get("month"), period.month)
  const urlYear = parseYear(searchParams.get("year"), period.year)
  const urlStatus = parseStatus(searchParams.get("status"))

  const page = history ? (embedded ? localPage : urlPage) : urlPage
  const q = personal ? undefined : embedded ? appliedSearch || undefined : urlQ
  const month = history ? undefined : urlMonth
  const year = personal
    ? searchParams.get("year")
      ? urlYear
      : undefined
    : embedded
      ? localYear || undefined
      : urlYear
  const status = embedded ? localStatus : urlStatus

  useEffect(() => {
    if (embedded || personal) return
    setSearch(searchParams.get("q") ?? "")
  }, [embedded, personal, searchParams])

  useEffect(() => {
    if (embedded) return
    const requested = searchParams.get("payslip")
    if (requested) setPayslipId(requested)
  }, [embedded, searchParams])

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      if (embedded) {
        setAppliedSearch(search.trim())
        setLocalPage(1)
        return
      }

      const current = searchParams.get("q") ?? ""
      if (search === current) return
      replaceParams((params) => {
        if (search.trim()) params.set("q", search.trim())
        else params.delete("q")
        params.delete("page")
      })
    }, 300)
    return () => window.clearTimeout(timeout)
  }, [embedded, replaceParams, search, searchParams])

  const query = {
    search: q,
    employeeId,
    month,
    year,
    status,
    page,
    limit: 12,
  }

  const listQuery = useQuery({
    queryKey: payrollKeys.list(query),
    queryFn: () => listPayrolls(query),
  })

  const items = listQuery.data?.items ?? []
  const summary = listQuery.data?.summary
  const hasFilters = Boolean(q || status)
  const selectedPeriod = periodLabel(year ?? period.year, month ?? period.month)

  async function invalidate() {
    await queryClient.invalidateQueries({ queryKey: payrollKeys.all })
    await queryClient.invalidateQueries({ queryKey: dashboardKeys.summary })
  }

  function setFilter(key: "month" | "year" | "status", value: string) {
    if (embedded) {
      if (key === "year") setLocalYear(Number(value) || 0)
      if (key === "status") {
        setLocalStatus(value === "all" ? undefined : parseStatus(value))
      }
      setLocalPage(1)
      return
    }

    replaceParams((params) => {
      if (key === "status") {
        if (!value || value === "all") params.delete("status")
        else params.set("status", value)
      } else if (key === "month") {
        params.set("month", value)
      } else if (!value || value === "all") {
        params.delete("year")
      } else {
        params.set("year", value)
      }
      params.delete("page")
    })
  }

  function handlePageChange(nextPage: number) {
    if (embedded) {
      setLocalPage(nextPage)
      return
    }
    setPage(nextPage)
  }

  async function onGenerate() {
    setGenerating(true)
    try {
      const result = await generatePayroll({
        month: month ?? period.month,
        year: year ?? period.year,
      })
      const skipped = result.skippedDuplicates + result.skippedNoStructure
      toast.success(
        result.created
          ? `Generated ${result.created} ${result.created === 1 ? "payslip" : "payslips"}`
          : "No new payslips to generate"
      )
      if (skipped) {
        toast.message(
          [
            result.skippedDuplicates ? `${result.skippedDuplicates} already existed` : null,
            result.skippedNoStructure ? `${result.skippedNoStructure} missing a salary structure` : null,
          ]
            .filter(Boolean)
            .join(" · ")
        )
      }
      setConfirmGenerate(false)
      await invalidate()
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to generate payroll"))
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="space-y-6">
      {summary && !embedded ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Payslips"
            value={String(summary.employees)}
            hint={listQuery.data?.periodLabel ?? selectedPeriod}
            icon={Wallet}
          />
          <StatCard label="Generated" value={String(summary.generated)} hint="Awaiting payment" />
          <StatCard label="Paid" value={String(summary.paid)} hint="Marked as paid" icon={Banknote} />
          <StatCard
            label="Net payroll"
            value={formatMoney(summary.net)}
            hint={`${formatMoney(summary.gross)} gross`}
          />
        </div>
      ) : null}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {!history ? (
            <NativeSelect
              aria-label="Month"
              value={String(month ?? period.month)}
              onChange={(event) => setFilter("month", event.target.value)}
            >
              {MONTH_LABELS.map((label, index) => (
                <option key={label} value={String(index + 1)}>
                  {label}
                </option>
              ))}
            </NativeSelect>
          ) : null}
          <NativeSelect
            aria-label="Year"
            value={history && !year ? "all" : String(year ?? period.year)}
            onChange={(event) => setFilter("year", event.target.value)}
          >
            {history ? <option value="all">All years</option> : null}
            {yearOptions(period.year).map((option) => (
              <option key={option} value={String(option)}>
                {option}
              </option>
            ))}
          </NativeSelect>
          <NativeSelect
            aria-label="Status"
            value={status ?? "all"}
            onChange={(event) => setFilter("status", event.target.value)}
          >
            <option value="all">All statuses</option>
            {PAYROLL_STATUSES.map((item) => (
              <option key={item} value={item}>
                {PAYROLL_STATUS_LABELS[item]}
              </option>
            ))}
          </NativeSelect>
          {!personal ? (
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search people"
              className="sm:w-56"
            />
          ) : null}
        </div>
        {canManage && !embedded ? (
          <Button onClick={() => setConfirmGenerate(true)}>Generate payroll</Button>
        ) : null}
      </div>

      {listQuery.isLoading ? <LoadingSkeleton rows={6} /> : null}
      {listQuery.isError ? (
        <QueryErrorState
          title="Could not load payroll"
          message={getErrorMessage(listQuery.error, "Unable to load payroll")}
          onRetry={() => void listQuery.refetch()}
        />
      ) : null}

      {listQuery.data && items.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title={personal ? "No payslips yet" : embedded ? "No payroll history" : "No payroll for this month"}
          description={
            personal
              ? "Your salary slip will show up here after payroll is generated."
              : embedded
              ? "Generate a monthly run after this person has a salary structure."
              : hasFilters
                ? "Nothing matches these filters."
                : "Set salary structures, then generate this month’s payroll. Duplicate runs are blocked."
          }
          action={
            canManage ? (
              <Button
                variant="outline"
                onClick={() => (embedded ? setStructureOpen(true) : setConfirmGenerate(true))}
              >
                {embedded ? "Set salary structure" : "Generate payroll"}
              </Button>
            ) : undefined
          }
        />
      ) : null}

      {items.length > 0 ? (
        <Card>
          <CardContent className="px-0 pt-0">
            <Table>
              <TableHeader>
                <TableRow>
                  {!personal ? <TableHead>Employee</TableHead> : null}
                  {history ? <TableHead>Period</TableHead> : null}
                  <TableHead className="text-right">Gross</TableHead>
                  <TableHead className="text-right">Deductions</TableHead>
                  <TableHead className="text-right">Net</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-12">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((run) => (
                  <TableRow key={run.id}>
                    {!personal ? (
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar size="sm">
                          <AvatarImage src={run.employee?.profileImage || getDummyAvatarUrl(run.employee?.id || run.employee?.name)} alt="" />
                          <AvatarFallback>{run.employee?.initials ?? "—"}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{run.employee?.name ?? "Unknown"}</p>
                          <p className="truncate text-xs text-muted-foreground">
                            {run.employee?.employeeCode}
                            {run.employee?.department ? ` · ${run.employee.department}` : ""}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    ) : null}
                    {history ? <TableCell>{run.periodLabel}</TableCell> : null}
                    <TableCell className="font-number text-right">{formatMoney(run.grossSalary)}</TableCell>
                    <TableCell className="font-number text-right">
                      {formatMoney(run.totalDeductions)}
                    </TableCell>
                    <TableCell className="font-number text-right font-medium">
                      {formatMoney(run.netSalary)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        label={PAYROLL_STATUS_LABELS[run.status]}
                        tone={payrollStatusTone(run.status)}
                      />
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
                          <MoreHorizontal />
                          <span className="sr-only">Payroll actions</span>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setBreakdown(run)}>
                            Salary breakdown
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setPayslipId(run.id)}>
                            Payslip preview
                          </DropdownMenuItem>
                          {canManage && run.status !== "paid" ? (
                            <DropdownMenuItem onClick={() => setPaying(run)}>
                              Mark as paid
                            </DropdownMenuItem>
                          ) : null}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : null}

      {listQuery.data ? (
        <ListPagination
          page={listQuery.data.page}
          totalPages={listQuery.data.totalPages}
          total={listQuery.data.total}
          onPageChange={handlePageChange}
        />
      ) : null}

      <SalaryStructureDialog
        open={structureOpen}
        onOpenChange={setStructureOpen}
        employeeId={employeeId}
        onSaved={invalidate}
      />
      <PayslipDialog
        payrollId={payslipId}
        open={Boolean(payslipId)}
        onOpenChange={(open) => {
          if (!open) {
            setPayslipId(null)
            if (!embedded && searchParams.get("payslip")) {
              replaceParams((params) => {
                params.delete("payslip")
              })
            }
          }
        }}
      />
      <Dialog open={Boolean(breakdown)} onOpenChange={(open) => !open && setBreakdown(null)}>
        <DialogContent size="lg" className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Salary breakdown</DialogTitle>
            <DialogDescription>
              {breakdown
                ? `${breakdown.employee?.name ?? "Employee"} · ${breakdown.periodLabel}`
                : "Component snapshot for this run"}
            </DialogDescription>
          </DialogHeader>
          {breakdown ? (
            <SalaryBreakdown
              earnings={breakdown.earnings}
              deductions={breakdown.deductions}
              grossSalary={breakdown.grossSalary}
              totalDeductions={breakdown.totalDeductions}
              netSalary={breakdown.netSalary}
            />
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setBreakdown(null)}>
              Close
            </Button>
            {breakdown ? (
              <Button type="button" onClick={() => setPayslipId(breakdown.id)}>
                Open payslip
              </Button>
            ) : null}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={confirmGenerate}
        onOpenChange={(open) => {
          if (!open && !generating) setConfirmGenerate(false)
        }}
        title={`Generate payroll for ${selectedPeriod}?`}
        description="Employees without a salary structure, or who already have a run this month, will be skipped."
        confirmLabel="Generate"
        confirming={generating}
        onConfirm={onGenerate}
      />
      <ConfirmDialog
        open={Boolean(paying)}
        onOpenChange={(open) => {
          if (!open && !markingPaid) setPaying(null)
        }}
        title="Mark this payroll as paid?"
        description={
          paying
            ? `${paying.employee?.name ?? "This employee"} will be marked paid for ${paying.periodLabel}.`
            : "This cannot be undone from the list."
        }
        confirmLabel="Mark paid"
        confirming={markingPaid}
        onConfirm={async () => {
          if (!paying) return
          setMarkingPaid(true)
          try {
            await markPayrollPaid(paying.id)
            toast.success("Payroll marked as paid")
            setPaying(null)
            await invalidate()
          } catch (error) {
            toast.error(getErrorMessage(error, "Unable to mark this payroll as paid"))
          } finally {
            setMarkingPaid(false)
          }
        }}
      />
    </div>
  )
}

export function PayrollPageView() {
  const { can } = useAccess()
  const canManage = can(PERMISSIONS.PAYROLL_MANAGE)
  const personal = !can(PERMISSIONS.PAYROLL_READ) && !canManage
  const [structureOpen, setStructureOpen] = useState(false)

  return (
    <PageContainer width="wide">
      <PageHeader
        title={personal ? "Payslips" : "Payroll"}
        description={
          personal
            ? "Open the salary slip generated for you each month."
            : "Set salary structures, generate a monthly run, and mark payslips as paid. Tax rules stay out of this module on purpose."
        }
        actions={
          canManage ? (
            <Button variant="outline" onClick={() => setStructureOpen(true)}>
              <Plus />
              Salary structure
            </Button>
          ) : null
        }
      />
      <PayrollRuns structureOpen={structureOpen} onStructureOpenChange={setStructureOpen} />
    </PageContainer>
  )
}

"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Percent, TrendingUp } from "lucide-react"
import { toast } from "sonner"

import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { ConfirmDialog } from "@hr/components/shared/confirm-dialog"
import { LoadingSkeleton } from "@hr/components/shared/loading-state"
import { Button } from "@hr/components/ui/button"
import { Input } from "@hr/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@hr/components/ui/table"
import { formatMoney } from "@hr/constants/payroll"
import {
  currentReviewPeriod,
  formatPeriod,
  formatRating,
  PERFORMANCE_RATING_LABELS,
  periodOptions,
} from "@hr/constants/performance"
import { PERMISSIONS } from "@hr/constants/permissions"
import { paths } from "@hr/constants/paths"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { useAccess } from "@hr/hooks/use-access"
import { getErrorMessage } from "@hr/services/http"
import { applyPerformanceIncrements, getIncrementWorksheet, incrementKeys } from "@hr/services/increments"
import type { IncrementWorksheetRow } from "@hr/types/increment"

function todayKey() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date())
}

export function PerformanceIncrementView() {
  const queryClient = useQueryClient()
  const { can } = useAccess()
  const canApply = can(PERMISSIONS.PAYROLL_MANAGE)

  const [reviewPeriod, setReviewPeriod] = useState(currentReviewPeriod())
  const [effectiveFrom, setEffectiveFrom] = useState(todayKey())
  const [overrides, setOverrides] = useState<Record<string, number>>({})
  const [confirmOpen, setConfirmOpen] = useState(false)

  const worksheetQuery = useQuery({
    queryKey: incrementKeys.worksheet(reviewPeriod),
    queryFn: () => getIncrementWorksheet(reviewPeriod),
  })

  useEffect(() => {
    setOverrides({})
  }, [reviewPeriod])

  useEffect(() => {
    if (!worksheetQuery.data) return
    setOverrides((current) => {
      const next = { ...current }
      for (const row of worksheetQuery.data.items) {
        if (next[row.employeeId] === undefined) {
          next[row.employeeId] = row.suggestedIncrementPercent
        }
      }
      return next
    })
  }, [worksheetQuery.data])

  const rows = worksheetQuery.data?.items ?? []

  const applyItems = useMemo(() => {
    return rows
      .filter((row) => row.hasSalaryStructure && (overrides[row.employeeId] ?? 0) > 0)
      .map((row) => ({
        employeeId: row.employeeId,
        incrementPercent: overrides[row.employeeId] ?? row.suggestedIncrementPercent,
      }))
  }, [rows, overrides])

  const applyMutation = useMutation({
    mutationFn: () =>
      applyPerformanceIncrements({
        reviewPeriod,
        effectiveFrom,
        items: applyItems,
      }),
    onSuccess: (result) => {
      toast.success(result.message)
      setConfirmOpen(false)
      void queryClient.invalidateQueries({ queryKey: incrementKeys.all })
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Could not apply increments"))
    },
  })

  function setPercent(employeeId: string, value: number) {
    const clamped = Math.min(100, Math.max(0, value))
    setOverrides((current) => ({ ...current, [employeeId]: clamped }))
  }

  function rowProjectedGross(row: IncrementWorksheetRow) {
    const percent = overrides[row.employeeId] ?? row.suggestedIncrementPercent
    const factor = 1 + percent / 100
    return Math.round(row.currentGross * factor)
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Performance"
        title="Salary increments"
        description="Suggested raises from submitted review ratings. Payroll admins can adjust % per employee before applying new salary structures."
        actions={
          <Button size="sm" variant="outline" nativeButton={false} render={<Link href={paths.performance} />}>
            Back to reviews
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground" htmlFor="review-period">
            Review period
          </label>
          <NativeSelect
            id="review-period"
            className="min-w-[10rem]"
            value={reviewPeriod}
            onChange={(event) => setReviewPeriod(event.target.value)}
          >
            {periodOptions().map((period) => (
              <option key={period} value={period}>
                {formatPeriod(period)}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground" htmlFor="effective-from">
            Effective from
          </label>
          <Input
            id="effective-from"
            type="date"
            value={effectiveFrom}
            onChange={(event) => setEffectiveFrom(event.target.value)}
            disabled={!canApply}
          />
        </div>
        {canApply ? (
          <Button
            className="sm:ml-auto"
            disabled={applyItems.length === 0 || applyMutation.isPending}
            onClick={() => setConfirmOpen(true)}
          >
            <TrendingUp className="size-4" />
            Apply {applyItems.length} increment(s)
          </Button>
        ) : (
          <p className="text-xs text-muted-foreground sm:ml-auto sm:max-w-xs">
            View suggested increments here. Only payroll managers can edit percentages and apply changes.
          </p>
        )}
      </div>

      {worksheetQuery.data?.ratingBands ? (
        <div className="mb-4 flex flex-wrap gap-2 text-xs text-muted-foreground">
          <Percent className="size-3.5" />
          {worksheetQuery.data.ratingBands.map((band) => (
            <span key={band.rating} className="rounded-md border px-2 py-0.5">
              {band.rating}★ → {band.incrementPercent}%
            </span>
          ))}
        </div>
      ) : null}

      {worksheetQuery.isLoading ? (
        <LoadingSkeleton />
      ) : worksheetQuery.isError ? (
        <QueryErrorState
          message={getErrorMessage(worksheetQuery.error, "Unable to load increment worksheet")}
          onRetry={() => worksheetQuery.refetch()}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead className="text-right">Suggested %</TableHead>
                <TableHead className="text-right">Approved %</TableHead>
                <TableHead className="text-right">Current gross</TableHead>
                <TableHead className="text-right">New gross</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => {
                const percent = overrides[row.employeeId] ?? row.suggestedIncrementPercent
                const ratingLabel =
                  row.rating != null
                    ? `${formatRating(row.rating)} · ${PERFORMANCE_RATING_LABELS[row.rating as 1 | 2 | 3 | 4 | 5] ?? ""}`
                    : "No submitted review"

                return (
                  <TableRow key={row.employeeId}>
                    <TableCell>
                      <div className="font-medium">{row.employeeName}</div>
                      <div className="text-xs text-muted-foreground">
                        {row.employeeCode || row.department || "—"}
                        {!row.hasSalaryStructure ? " · No salary structure" : ""}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{ratingLabel}</TableCell>
                    <TableCell className="text-right font-number">{row.suggestedIncrementPercent}%</TableCell>
                    <TableCell className="text-right">
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        step={0.5}
                        className="ml-auto h-8 w-20 text-right font-number"
                        value={percent}
                        disabled={!canApply || !row.hasSalaryStructure}
                        onChange={(event) => setPercent(row.employeeId, Number(event.target.value))}
                      />
                    </TableCell>
                    <TableCell className="text-right font-number">{formatMoney(row.currentGross)}</TableCell>
                    <TableCell className="text-right font-number">
                      {row.hasSalaryStructure ? formatMoney(rowProjectedGross(row)) : "—"}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Apply performance increments?"
        description={`This creates new salary structures for ${applyItems.length} employee(s), effective ${effectiveFrom}. Basic, HRA, and allowances increase by the approved percentage.`}
        confirmLabel="Apply increments"
        confirming={applyMutation.isPending}
        onConfirm={() => applyMutation.mutate()}
      />
    </PageContainer>
  )
}

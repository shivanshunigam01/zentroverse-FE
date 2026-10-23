"use client"

import { useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"

import { Can } from "@hr/components/auth/can"
import { LoadingState } from "@hr/components/shared/loading-state"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import { formatMoney } from "@hr/constants/payroll"
import { PERMISSIONS } from "@hr/constants/permissions"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { PayrollRuns } from "@hr/features/payroll/payroll-view"
import { SalaryBreakdown } from "@hr/features/payroll/salary-breakdown"
import { getErrorMessage } from "@hr/services/http"
import { listSalaryStructures, payrollKeys } from "@hr/services/payroll"

export function PayrollProfilePanel({ employeeId }: { employeeId: string }) {
  const queryClient = useQueryClient()
  const [structureOpen, setStructureOpen] = useState(false)
  const structureQuery = useQuery({
    queryKey: payrollKeys.structures({ employeeId, page: 1, limit: 1 }),
    queryFn: () => listSalaryStructures({ employeeId, page: 1, limit: 1 }),
  })
  const current = structureQuery.data?.items[0]

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle>Current salary structure</CardTitle>
            <CardDescription>
              {current
                ? `Effective ${current.effectiveFromLabel}`
                : "No structure on file yet. Add one before generating payroll."}
            </CardDescription>
          </div>
          <Can permission={PERMISSIONS.PAYROLL_MANAGE}>
            <Button variant="outline" size="sm" onClick={() => setStructureOpen(true)}>
              {current ? "Update structure" : "Set salary structure"}
            </Button>
          </Can>
        </CardHeader>
        <CardContent>
          {structureQuery.isLoading ? <LoadingState label="Loading salary structure" /> : null}
          {structureQuery.isError ? (
            <QueryErrorState
              title="Could not load salary structure"
              message={getErrorMessage(structureQuery.error, "Unable to load salary structure")}
              onRetry={() => void structureQuery.refetch()}
            />
          ) : null}
          {current ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Basic {formatMoney(current.basicSalary)} · HRA {formatMoney(current.hra)}
              </p>
              <SalaryBreakdown
                earnings={current.breakdown.earnings}
                deductions={current.breakdown.deductions}
                grossSalary={current.breakdown.grossSalary}
                totalDeductions={current.breakdown.totalDeductions}
                netSalary={current.breakdown.netSalary}
              />
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payroll history</CardTitle>
          <CardDescription>Monthly runs generated for this person.</CardDescription>
        </CardHeader>
        <CardContent>
          <PayrollRuns
            employeeId={employeeId}
            structureOpen={structureOpen}
            onStructureOpenChange={(open) => {
              setStructureOpen(open)
              if (!open) {
                void queryClient.invalidateQueries({ queryKey: payrollKeys.all })
              }
            }}
          />
        </CardContent>
      </Card>
    </div>
  )
}

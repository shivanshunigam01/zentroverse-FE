"use client"

import { useQuery } from "@tanstack/react-query"

import { LoadingState } from "@hr/components/shared/loading-state"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import { LeaveBalanceCards } from "@hr/features/leave/leave-balance-cards"
import { LeaveHistoryTable } from "@hr/features/leave/leave-history"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { getErrorMessage } from "@hr/services/http"
import { getLeaveBalances, leaveKeys, listLeaveRequests } from "@hr/services/leave"

export function LeaveProfilePanel({ employeeId }: { employeeId: string }) {
  const balancesQuery = useQuery({
    queryKey: leaveKeys.balances(employeeId),
    queryFn: () => getLeaveBalances({ employeeId }),
  })

  const historyQuery = useQuery({
    queryKey: leaveKeys.requests({ employeeId, limit: 8, page: 1 }),
    queryFn: () => listLeaveRequests({ employeeId, limit: 8, page: 1 }),
  })

  return (
    <div className="space-y-4">
      {balancesQuery.isLoading ? <LoadingState label="Loading leave balances" /> : null}
      {balancesQuery.isError ? (
        <QueryErrorState
          title="Could not load leave"
          message={getErrorMessage(balancesQuery.error, "Unable to load leave balances")}
          onRetry={() => void balancesQuery.refetch()}
        />
      ) : null}
      {balancesQuery.data ? (
        <LeaveBalanceCards year={balancesQuery.data.year} items={balancesQuery.data.items} />
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Recent requests</CardTitle>
          <CardDescription>Latest leave submitted for this person.</CardDescription>
        </CardHeader>
        <CardContent>
          {historyQuery.isLoading ? <LoadingState label="Loading requests" /> : null}
          {historyQuery.data ? (
            <LeaveHistoryTable requests={historyQuery.data.items} empty="No leave requests yet." />
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}

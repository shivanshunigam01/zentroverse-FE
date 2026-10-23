"use client"

import { useState } from "react"
import Link from "next/link"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Umbrella } from "lucide-react"

import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { EmptyState } from "@hr/components/shared/empty-state"
import { LoadingSkeleton } from "@hr/components/shared/loading-state"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@hr/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@hr/components/ui/tabs"
import { PERMISSIONS } from "@hr/constants/permissions"
import { paths } from "@hr/constants/paths"
import { LeaveApplyForm } from "@hr/features/leave/leave-apply-form"
import { LeaveApprovalsTable } from "@hr/features/leave/leave-approvals"
import { LeaveBalanceCards } from "@hr/features/leave/leave-balance-cards"
import { LeaveCalendarGrid } from "@hr/features/leave/leave-calendar"
import { LeaveHistoryTable } from "@hr/features/leave/leave-history"
import { LeaveTypesPanel } from "@hr/features/leave/leave-types-panel"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { useAccess } from "@hr/hooks/use-access"
import { attendanceKeys } from "@hr/services/attendance"
import { dashboardKeys } from "@hr/services/dashboard"
import { getErrorMessage } from "@hr/services/http"
import {
  approveLeave,
  cancelLeave,
  getLeaveBalances,
  getLeaveCalendar,
  leaveKeys,
  listLeaveRequests,
  listLeaveTypes,
  rejectLeave,
} from "@hr/services/leave"
import { LEAVE_REQUEST_STATUSES, LEAVE_STATUS_LABELS } from "@hr/constants/leave"
import type { LeaveRequestStatus } from "@hr/types/leave"

export function LeaveView() {
  const queryClient = useQueryClient()
  const { can, canAny } = useAccess()
  const canDecide = canAny([PERMISSIONS.LEAVE_APPROVE_TEAM, PERMISSIONS.LEAVE_MANAGE])
  const canManageTypes = can(PERMISSIONS.LEAVE_MANAGE)
  const canApply = can(PERMISSIONS.LEAVE_CREATE_SELF)
  const showEmployee = canAny([
    PERMISSIONS.LEAVE_READ,
    PERMISSIONS.LEAVE_READ_TEAM,
    PERMISSIONS.LEAVE_MANAGE,
    PERMISSIONS.LEAVE_APPROVE_TEAM,
  ])

  const [applyOpen, setApplyOpen] = useState(false)
  const [month, setMonth] = useState<string | undefined>(undefined)
  const [status, setStatus] = useState<LeaveRequestStatus | "all">("all")
  const [page, setPage] = useState(1)

  const balancesQuery = useQuery({
    queryKey: leaveKeys.balances(),
    queryFn: () => getLeaveBalances(),
    retry: false,
  })

  const calendarQuery = useQuery({
    queryKey: leaveKeys.calendar(month ?? "current"),
    queryFn: () => getLeaveCalendar({ month }),
  })

  const historyQuery = useQuery({
    queryKey: leaveKeys.requests({
      status: status === "all" ? undefined : status,
      page,
      limit: 12,
    }),
    queryFn: () =>
      listLeaveRequests({
        status: status === "all" ? undefined : status,
        page,
        limit: 12,
      }),
  })

  const pendingQuery = useQuery({
    queryKey: leaveKeys.requests({ status: "pending", page: 1, limit: 50 }),
    queryFn: () => listLeaveRequests({ status: "pending", page: 1, limit: 50 }),
    enabled: canDecide,
  })

  const typesQuery = useQuery({
    queryKey: leaveKeys.types,
    queryFn: listLeaveTypes,
    enabled: canManageTypes,
  })

  async function invalidateLeave() {
    await queryClient.invalidateQueries({ queryKey: leaveKeys.all })
    await queryClient.invalidateQueries({ queryKey: dashboardKeys.summary })
    await queryClient.invalidateQueries({ queryKey: attendanceKeys.all })
  }

  const decide = useMutation({
    mutationFn: async ({
      id,
      action,
      comment,
    }: {
      id: string
      action: "approve" | "reject"
      comment?: string
    }) => {
      if (action === "approve") return approveLeave(id, comment)
      return rejectLeave(id, comment)
    },
    onSuccess: async () => {
      await invalidateLeave()
    },
  })

  return (
    <PageContainer width="wide">
      <PageHeader
        title="Leave"
        description="Balances, requests, and approvals for time away."
        actions={
          canApply ? (
            <>
              <Button variant="outline" onClick={() => setApplyOpen(true)}>
                Apply leave
              </Button>
              <Button nativeButton={false} render={<Link href={paths.leaveNew} />}>
                Full form
              </Button>
            </>
          ) : null
        }
      />

      <div className="space-y-6">
        {balancesQuery.isLoading ? <LoadingSkeleton rows={3} /> : null}
        {balancesQuery.isError ? (
          <EmptyState
            icon={Umbrella}
            title="No leave balances"
            description={getErrorMessage(
              balancesQuery.error,
              "An employee profile is needed to show your balances."
            )}
          />
        ) : null}
        {balancesQuery.data ? (
          <LeaveBalanceCards year={balancesQuery.data.year} items={balancesQuery.data.items} />
        ) : null}

        <Tabs defaultValue="calendar">
          <TabsList variant="line" className="mb-4 w-full flex-wrap justify-start">
            <TabsTrigger value="calendar">Calendar</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
            {canDecide ? (
              <TabsTrigger value="approvals">
                Approvals
                {pendingQuery.data && pendingQuery.data.total > 0
                  ? ` (${pendingQuery.data.total})`
                  : ""}
              </TabsTrigger>
            ) : null}
            {canManageTypes ? <TabsTrigger value="types">Types</TabsTrigger> : null}
          </TabsList>

          <TabsContent value="calendar">
            {calendarQuery.isLoading ? <LoadingSkeleton rows={4} /> : null}
            {calendarQuery.isError ? (
              <QueryErrorState
                title="Could not load the calendar"
                message={getErrorMessage(calendarQuery.error, "Unable to load leave calendar")}
                onRetry={() => void calendarQuery.refetch()}
              />
            ) : null}
            {calendarQuery.data ? (
              <LeaveCalendarGrid
                calendar={calendarQuery.data}
                onMonthChange={(next) => setMonth(next)}
              />
            ) : null}
          </TabsContent>

          <TabsContent value="history">
            <Card>
              <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle>Request history</CardTitle>
                  <CardDescription>Submitted leave, including cancelled requests.</CardDescription>
                </div>
                <NativeSelect
                  value={status}
                  onChange={(event) => {
                    setStatus(event.target.value as LeaveRequestStatus | "all")
                    setPage(1)
                  }}
                >
                  <option value="all">All statuses</option>
                  {LEAVE_REQUEST_STATUSES.map((item) => (
                    <option key={item} value={item}>
                      {LEAVE_STATUS_LABELS[item]}
                    </option>
                  ))}
                </NativeSelect>
              </CardHeader>
              <CardContent className="space-y-4">
                {historyQuery.isLoading ? <LoadingSkeleton rows={4} /> : null}
                {historyQuery.isError ? (
                  <QueryErrorState
                    title="Could not load requests"
                    message={getErrorMessage(historyQuery.error, "Unable to load leave history")}
                    onRetry={() => void historyQuery.refetch()}
                  />
                ) : null}
                {historyQuery.data ? (
                  <>
                    <LeaveHistoryTable
                      requests={historyQuery.data.items}
                      showEmployee={showEmployee}
                      canCancel={canApply || canManageTypes}
                      onCancel={async (id) => {
                        await cancelLeave(id)
                        await invalidateLeave()
                      }}
                    />
                    <ListPagination
                      page={historyQuery.data.page}
                      totalPages={historyQuery.data.totalPages}
                      total={historyQuery.data.total}
                      onPageChange={setPage}
                    />
                  </>
                ) : null}
              </CardContent>
            </Card>
          </TabsContent>

          {canDecide ? (
            <TabsContent value="approvals">
              <Card>
                <CardHeader>
                  <CardTitle>Pending approvals</CardTitle>
                  <CardDescription>
                    Approve or reject requests in your scope. You cannot decide your own leave.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {pendingQuery.isLoading ? <LoadingSkeleton rows={4} /> : null}
                  {pendingQuery.isError ? (
                    <QueryErrorState
                      title="Could not load pending requests"
                      message={getErrorMessage(pendingQuery.error, "Unable to load approvals")}
                      onRetry={() => void pendingQuery.refetch()}
                    />
                  ) : null}
                  {pendingQuery.data ? (
                    <LeaveApprovalsTable
                      requests={pendingQuery.data.items}
                      onApprove={async (id, comment) => {
                        await decide.mutateAsync({ id, action: "approve", comment })
                      }}
                      onReject={async (id, comment) => {
                        await decide.mutateAsync({ id, action: "reject", comment })
                      }}
                    />
                  ) : null}
                </CardContent>
              </Card>
            </TabsContent>
          ) : null}

          {canManageTypes ? (
            <TabsContent value="types">
              {typesQuery.isLoading ? <LoadingSkeleton rows={4} /> : null}
              {typesQuery.data ? <LeaveTypesPanel types={typesQuery.data} /> : null}
            </TabsContent>
          ) : null}
        </Tabs>
      </div>

      <Dialog open={applyOpen} onOpenChange={setApplyOpen}>
        <DialogContent size="lg">
          <DialogHeader>
            <DialogTitle>Apply leave</DialogTitle>
            <DialogDescription>
              Working days are counted from your organization calendar. Pending requests hold
              balance until they are decided.
            </DialogDescription>
          </DialogHeader>
          <LeaveApplyForm onSuccess={() => setApplyOpen(false)} />
        </DialogContent>
      </Dialog>
    </PageContainer>
  )
}

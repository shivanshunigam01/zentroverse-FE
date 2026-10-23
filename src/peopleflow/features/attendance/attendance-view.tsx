"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { EmptyState } from "@hr/components/shared/empty-state"
import { LoadingSkeleton } from "@hr/components/shared/loading-state"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@hr/components/ui/tabs"
import { PERMISSIONS } from "@hr/constants/permissions"
import { paths } from "@hr/constants/paths"
import { AttendanceCalendar } from "@hr/features/attendance/attendance-calendar"
import { AttendanceDaily } from "@hr/features/attendance/attendance-daily"
import { AttendanceHistoryTable } from "@hr/features/attendance/attendance-history"
import { AttendanceReport } from "@hr/features/attendance/attendance-report"
import { WorkdayCard } from "@hr/features/attendance/workday-card"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { useAccess } from "@hr/hooks/use-access"
import {
  attendanceKeys,
  checkIn,
  checkOut,
  endBreak,
  getAttendanceCalendar,
  getTodayAttendance,
  listAttendance,
  startBreak,
} from "@hr/services/attendance"
import { dashboardKeys } from "@hr/services/dashboard"
import { getErrorMessage } from "@hr/services/http"
import { CalendarCheck } from "lucide-react"

export function AttendanceView() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const { canAny } = useAccess()
  const handledQuickAction = useRef<string | null>(null)
  const canOverview = canAny([
    PERMISSIONS.ATTENDANCE_READ,
    PERMISSIONS.ATTENDANCE_READ_TEAM,
    PERMISSIONS.ATTENDANCE_MANAGE,
  ])
  const [month, setMonth] = useState<string | undefined>(undefined)

  const todayQuery = useQuery({
    queryKey: attendanceKeys.today,
    queryFn: getTodayAttendance,
    staleTime: 15_000,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  })

  const resolvedMonth = month ?? todayQuery.data?.today.slice(0, 7)
  const from = resolvedMonth ? `${resolvedMonth}-01` : undefined

  const calendarQuery = useQuery({
    queryKey: attendanceKeys.calendar(resolvedMonth ?? ""),
    queryFn: () => getAttendanceCalendar({ month: resolvedMonth }),
    enabled: Boolean(resolvedMonth && todayQuery.data?.employee),
  })

  const historyQuery = useQuery({
    queryKey: attendanceKeys.list({ from, to: todayQuery.data?.today, limit: 31, page: 1 }),
    queryFn: () => listAttendance({ from, to: todayQuery.data?.today, limit: 31, page: 1 }),
    enabled: Boolean(from && todayQuery.data?.today && todayQuery.data.employee),
  })

  async function invalidateAll() {
    await queryClient.invalidateQueries({ queryKey: attendanceKeys.all })
    await queryClient.invalidateQueries({ queryKey: dashboardKeys.summary })
  }

  const punch = useMutation({
    mutationFn: async (action: "in" | "out" | "break-start" | "break-end" | { wfh: boolean }) => {
      if (action === "out") return checkOut()
      if (action === "break-start") return startBreak()
      if (action === "break-end") return endBreak()
      if (action === "in") return checkIn()
      return checkIn({ wfh: action.wfh })
    },
    onSuccess: async (data, action) => {
      queryClient.setQueryData(attendanceKeys.today, data)
      await invalidateAll()
      if (action === "out") toast.success("Checked out")
      else if (action === "break-start") toast.success("Break started")
      else if (action === "break-end") toast.success("Break ended")
      else toast.success("Checked in")
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Unable to update attendance"))
    },
  })

  useEffect(() => {
    const action = searchParams.get("action")
    if (action !== "check-in" && action !== "check-out") {
      return
    }
    if (handledQuickAction.current === action) {
      return
    }
    if (!todayQuery.data?.employee || punch.isPending) {
      return
    }

    handledQuickAction.current = action
    const clearAction = () => {
      router.replace(paths.attendance, { scroll: false })
    }

    if (action === "check-in") {
      if (
        todayQuery.data.sessionStatus === "not_started" ||
        todayQuery.data.sessionStatus === "holiday"
      ) {
        punch.mutate("in", { onSettled: clearAction })
      } else {
        clearAction()
      }
      return
    }

    if (
      todayQuery.data.sessionStatus === "working" ||
      todayQuery.data.sessionStatus === "on_break"
    ) {
      punch.mutate("out", { onSettled: clearAction })
    } else {
      clearAction()
    }
  }, [punch, router, searchParams, todayQuery.data])

  return (
    <PageContainer width="wide">
      <PageHeader
        title="Attendance"
        description="Check in for the day, track hours, and review presence across the team."
      />

      {todayQuery.isLoading ? <LoadingSkeleton rows={5} /> : null}

      {todayQuery.isError ? (
        <QueryErrorState
          title="Could not load today"
          message={getErrorMessage(todayQuery.error, "Unable to load your workday")}
          onRetry={() => void todayQuery.refetch()}
        />
      ) : null}

      {todayQuery.data ? (
        <div className="space-y-6">
          {todayQuery.data.employee ? (
            <WorkdayCard
              today={todayQuery.data}
              pending={punch.isPending}
              onCheckIn={(wfh) => punch.mutate({ wfh })}
              onCheckOut={() => punch.mutate("out")}
              onStartBreak={() => punch.mutate("break-start")}
              onEndBreak={() => punch.mutate("break-end")}
            />
          ) : (
            <EmptyState
              icon={CalendarCheck}
              title="No employee profile"
              description="Check-in needs an employee record linked to this account. Team overview is still available below."
            />
          )}

          {canOverview ? (
            <Tabs defaultValue="overview">
              <TabsList variant="line" className="mb-4 w-full flex-wrap justify-start">
                <TabsTrigger value="overview">Daily overview</TabsTrigger>
                <TabsTrigger value="reports">Monthly report</TabsTrigger>
                {todayQuery.data.employee ? (
                  <TabsTrigger value="mine">My month</TabsTrigger>
                ) : null}
              </TabsList>
              <TabsContent value="overview">
                <AttendanceDaily defaultDate={todayQuery.data.today} />
              </TabsContent>
              <TabsContent value="reports">
                <AttendanceReport defaultMonth={todayQuery.data.today.slice(0, 7)} />
              </TabsContent>
              {todayQuery.data.employee ? (
                <TabsContent value="mine" className="space-y-4">
                  <MyMonth
                    calendarQuery={calendarQuery}
                    historyQuery={historyQuery}
                    onMonthChange={setMonth}
                  />
                </TabsContent>
              ) : null}
            </Tabs>
          ) : todayQuery.data.employee ? (
            <MyMonth
              calendarQuery={calendarQuery}
              historyQuery={historyQuery}
              onMonthChange={setMonth}
            />
          ) : null}
        </div>
      ) : null}
    </PageContainer>
  )
}

function MyMonth({
  calendarQuery,
  historyQuery,
  onMonthChange,
}: {
  calendarQuery: ReturnType<typeof useQuery<Awaited<ReturnType<typeof getAttendanceCalendar>>>>
  historyQuery: ReturnType<typeof useQuery<Awaited<ReturnType<typeof listAttendance>>>>
  onMonthChange: (month: string) => void
}) {
  return (
    <div className="space-y-4">
      {calendarQuery.isLoading ? <LoadingSkeleton rows={4} /> : null}
      {calendarQuery.isError ? (
        <QueryErrorState
          title="Could not load the calendar"
          message={getErrorMessage(calendarQuery.error, "Unable to load your month")}
          onRetry={() => void calendarQuery.refetch()}
        />
      ) : null}
      {calendarQuery.data ? (
        <AttendanceCalendar calendar={calendarQuery.data} onMonthChange={onMonthChange} />
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>History</CardTitle>
          <CardDescription>Check-ins for this month.</CardDescription>
        </CardHeader>
        <CardContent>
          {historyQuery.isLoading ? <LoadingSkeleton rows={4} /> : null}
          {historyQuery.data ? (
            <AttendanceHistoryTable records={historyQuery.data.items} />
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}

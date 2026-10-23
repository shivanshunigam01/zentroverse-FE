"use client"

import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"

import { StatusBadge } from "@hr/components/shared/status-badge"
import { Card, CardContent } from "@hr/components/ui/card"
import { Input } from "@hr/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@hr/components/ui/table"
import { ATTENDANCE_STATUSES, ATTENDANCE_STATUS_LABELS } from "@hr/constants/attendance"
import { formatDuration, statusLabel, statusTone } from "@hr/features/attendance/helpers"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { LoadingSkeleton } from "@hr/components/shared/loading-state"
import { attendanceKeys, getDailyOverview } from "@hr/services/attendance"
import { getErrorMessage } from "@hr/services/http"
import { listDepartments, organizationKeys } from "@hr/services/organization"
import { NumberValue } from "@hr/components/shared/typography"

export function AttendanceDaily({ defaultDate }: { defaultDate: string }) {
  const [date, setDate] = useState(defaultDate)
  const [search, setSearch] = useState("")
  const [debounced, setDebounced] = useState("")
  const [departmentId, setDepartmentId] = useState("all")
  const [status, setStatus] = useState("all")
  const [page, setPage] = useState(1)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(search.trim()), 300)
    return () => window.clearTimeout(timer)
  }, [search])

  const query = useQuery({
    queryKey: attendanceKeys.daily({
      date,
      search: debounced || undefined,
      departmentId: departmentId === "all" ? undefined : departmentId,
      status: status === "all" ? undefined : status,
      page,
    }),
    queryFn: () =>
      getDailyOverview({
        date,
        search: debounced || undefined,
        departmentId: departmentId === "all" ? undefined : departmentId,
        status: status === "all" ? undefined : status,
        page,
        limit: 20,
      }),
  })

  const departmentsQuery = useQuery({
    queryKey: organizationKeys.departments({ limit: 50, page: 1 }),
    queryFn: () => listDepartments({ limit: 50, page: 1 }),
  })

  const data = query.data

  return (
    <div className="space-y-4">
      {data ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Summary label="Present" value={data.summary.present} />
          <Summary label="Late" value={data.summary.late} />
          <Summary label="Absent" value={data.summary.absent} />
          <Summary label="On leave" value={data.summary.leave} />
        </div>
      ) : null}

      <div className="flex flex-col gap-3 lg:flex-row">
        <Input type="date" value={date} onChange={(event) => { setDate(event.target.value); setPage(1) }} className="lg:w-44" />
        <Input
          value={search}
          onChange={(event) => { setSearch(event.target.value); setPage(1) }}
          placeholder="Search people"
        />
        <NativeSelect
          value={departmentId}
          onChange={(event) => { setDepartmentId(event.target.value); setPage(1) }}
        >
          <option value="all">All departments</option>
          {(departmentsQuery.data?.items ?? []).map((department) => (
            <option key={department.id} value={department.id}>
              {department.name}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect value={status} onChange={(event) => { setStatus(event.target.value); setPage(1) }}>
          <option value="all">All statuses</option>
          {ATTENDANCE_STATUSES.map((item) => (
            <option key={item} value={item}>
              {ATTENDANCE_STATUS_LABELS[item]}
            </option>
          ))}
        </NativeSelect>
      </div>

      {query.isLoading ? <LoadingSkeleton rows={6} /> : null}
      {query.isError ? (
        <QueryErrorState
          title="Could not load daily attendance"
          message={getErrorMessage(query.error, "Unable to load today’s overview")}
          onRetry={() => void query.refetch()}
        />
      ) : null}

      {data && data.items.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">No people match these filters.</p>
      ) : null}

      {data && data.items.length > 0 ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>In</TableHead>
              <TableHead>Out</TableHead>
              <TableHead>Hours</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.items.map((row) => (
              <TableRow key={row.employee.id}>
                <TableCell>
                  <p className="font-medium">{row.employee.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {row.employee.department ?? "Unassigned"}
                  </p>
                </TableCell>
                <TableCell>{row.attendance?.checkInLabel ?? "—"}</TableCell>
                <TableCell>{row.attendance?.checkOutLabel ?? "—"}</TableCell>
                <TableCell>
                  {row.attendance ? formatDuration(row.attendance.workingMinutes) : "—"}
                </TableCell>
                <TableCell>
                  <StatusBadge label={statusLabel(row.status)} tone={statusTone(row.status)} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : null}

      {data ? (
        <ListPagination
          page={data.page}
          totalPages={data.totalPages}
          total={data.total}
          onPageChange={setPage}
        />
      ) : null}
    </div>
  )
}

function Summary({ label, value }: { label: string; value: number }) {
  return (
    <Card size="sm">
      <CardContent className="py-4">
        <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">{label}</p>
        <NumberValue className="mt-1 text-3xl">{value}</NumberValue>
      </CardContent>
    </Card>
  )
}

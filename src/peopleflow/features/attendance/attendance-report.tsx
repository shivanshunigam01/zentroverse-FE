"use client"

import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"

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
import { formatDuration, monthLabel, shiftMonth } from "@hr/features/attendance/helpers"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { LoadingSkeleton } from "@hr/components/shared/loading-state"
import { NumberValue } from "@hr/components/shared/typography"
import { attendanceKeys, getMonthlyReport } from "@hr/services/attendance"
import { getErrorMessage } from "@hr/services/http"
import { listDepartments, organizationKeys } from "@hr/services/organization"

function monthOptions(current: string) {
  const options = [current]
  for (let i = 1; i < 12; i += 1) {
    options.push(shiftMonth(current, -i))
  }
  return options
}

export function AttendanceReport({ defaultMonth }: { defaultMonth: string }) {
  const [month, setMonth] = useState(defaultMonth)
  const [search, setSearch] = useState("")
  const [debounced, setDebounced] = useState("")
  const [departmentId, setDepartmentId] = useState("all")
  const [page, setPage] = useState(1)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(search.trim()), 300)
    return () => window.clearTimeout(timer)
  }, [search])

  const query = useQuery({
    queryKey: attendanceKeys.monthly({
      month,
      search: debounced || undefined,
      departmentId: departmentId === "all" ? undefined : departmentId,
      page,
    }),
    queryFn: () =>
      getMonthlyReport({
        month,
        search: debounced || undefined,
        departmentId: departmentId === "all" ? undefined : departmentId,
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
      <div className="flex flex-col gap-3 lg:flex-row">
        <NativeSelect value={month} onChange={(event) => { setMonth(event.target.value); setPage(1) }}>
          {monthOptions(defaultMonth).map((value) => (
            <option key={value} value={value}>
              {monthLabel(value)}
            </option>
          ))}
        </NativeSelect>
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
      </div>

      {query.isLoading ? <LoadingSkeleton rows={6} /> : null}
      {query.isError ? (
        <QueryErrorState
          title="Could not load the monthly report"
          message={getErrorMessage(query.error, "Unable to load attendance report")}
          onRetry={() => void query.refetch()}
        />
      ) : null}

      {data ? (
        <Card size="sm">
          <CardContent className="flex flex-wrap items-end justify-between gap-3 py-4">
            <div>
              <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                Working days in range
              </p>
              <NumberValue className="text-3xl">{data.expectedDays}</NumberValue>
            </div>
            <p className="text-sm text-muted-foreground">{data.total} people</p>
          </CardContent>
        </Card>
      ) : null}

      {data && data.items.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">No people match these filters.</p>
      ) : null}

      {data && data.items.length > 0 ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>Present</TableHead>
              <TableHead>Late</TableHead>
              <TableHead>WFH</TableHead>
              <TableHead>Leave</TableHead>
              <TableHead>Absent</TableHead>
              <TableHead>Hours</TableHead>
              <TableHead>OT</TableHead>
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
                <TableCell>{row.present + row.halfDay}</TableCell>
                <TableCell>{row.late}</TableCell>
                <TableCell>{row.wfh}</TableCell>
                <TableCell>{row.leave}</TableCell>
                <TableCell>{row.absent}</TableCell>
                <TableCell>{formatDuration(row.workingMinutes)}</TableCell>
                <TableCell>{formatDuration(row.overtimeMinutes)}</TableCell>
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

"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { LayoutGrid, Plus, Table2, Users } from "lucide-react"
import { toast } from "sonner"

import { Can } from "@hr/components/auth/can"
import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { ConfirmDialog } from "@hr/components/shared/confirm-dialog"
import { EmptyState } from "@hr/components/shared/empty-state"
import { LoadingSkeleton } from "@hr/components/shared/loading-state"
import { StatusBadge } from "@hr/components/shared/status-badge"
import { Button } from "@hr/components/ui/button"
import { ButtonGroup } from "@hr/components/ui/button-group"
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
import { EMPLOYMENT_STATUSES, EMPLOYMENT_STATUS_LABELS } from "@hr/constants/employees"
import { PERMISSIONS } from "@hr/constants/permissions"
import { employeeEditPath, employeePath, paths } from "@hr/constants/paths"
import { EmployeeCard } from "@hr/features/employees/employee-card"
import { statusLabel, statusTone } from "@hr/features/employees/helpers"
import { useListParams } from "@hr/features/organization/list-filters"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { dashboardKeys } from "@hr/services/dashboard"
import { getErrorMessage } from "@hr/services/http"
import {
  activateEmployee,
  deactivateEmployee,
  employeeKeys,
  listEmployees,
} from "@hr/services/employees"
import { listDepartments, organizationKeys } from "@hr/services/organization"
import type { Employee } from "@hr/types/employees"

export function EmployeeDirectory() {
  const queryClient = useQueryClient()
  const searchParams = useSearchParams()
  const { replaceParams, setPage } = useListParams()
  const [search, setSearch] = useState(searchParams.get("q") ?? "")
  const [pending, setPending] = useState<{
    employee: Employee
    action: "activate" | "deactivate"
  } | null>(null)
  const [working, setWorking] = useState(false)

  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)
  const q = searchParams.get("q") ?? undefined
  const departmentId =
    searchParams.get("departmentId") && searchParams.get("departmentId") !== "all"
      ? searchParams.get("departmentId") ?? undefined
      : undefined
  const employmentStatus = EMPLOYMENT_STATUSES.includes(
    searchParams.get("status") as (typeof EMPLOYMENT_STATUSES)[number]
  )
    ? (searchParams.get("status") as (typeof EMPLOYMENT_STATUSES)[number])
    : undefined
  const view = searchParams.get("view") === "table" ? "table" : "grid"

  useEffect(() => {
    setSearch(searchParams.get("q") ?? "")
  }, [searchParams])

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const current = searchParams.get("q") ?? ""
      if (search === current) {
        return
      }

      replaceParams((params) => {
        if (search.trim()) {
          params.set("q", search.trim())
        } else {
          params.delete("q")
        }
        params.delete("page")
      })
    }, 300)

    return () => window.clearTimeout(timeout)
  }, [replaceParams, search, searchParams])

  const query = useQuery({
    queryKey: employeeKeys.list({
      search: q,
      departmentId,
      employmentStatus,
      page,
      limit: 12,
    }),
    queryFn: () =>
      listEmployees({
        search: q,
        departmentId,
        employmentStatus,
        page,
        limit: 12,
      }),
  })

  const departmentsQuery = useQuery({
    queryKey: organizationKeys.departments({ limit: 50, page: 1 }),
    queryFn: () => listDepartments({ limit: 50, page: 1 }),
  })

  const items = query.data?.items ?? []
  const hasFilters = Boolean(q || departmentId || employmentStatus)

  async function confirmStatus() {
    if (!pending) {
      return
    }

    setWorking(true)

    try {
      if (pending.action === "activate") {
        await activateEmployee(pending.employee.id)
        toast.success("Employee activated")
      } else {
        await deactivateEmployee(pending.employee.id)
        toast.success("Employee deactivated")
      }
      await queryClient.invalidateQueries({ queryKey: ["employees"] })
      await queryClient.invalidateQueries({ queryKey: ["employee"] })
      await queryClient.invalidateQueries({ queryKey: dashboardKeys.summary })
      setPending(null)
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to update this employee"))
    } finally {
      setWorking(false)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        title="Employees"
        description="People directory for this organization."
        actions={
          <Can permission={PERMISSIONS.EMPLOYEES_MANAGE}>
            <Button nativeButton={false} render={<Link href={paths.employeeNew} />}>
              <Plus />
              Add employee
            </Button>
          </Can>
        }
      />

      <div className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search people"
              className="lg:max-w-sm"
              aria-label="Search employees"
            />
            <NativeSelect
              value={departmentId ?? "all"}
              onChange={(event) => {
                const value = event.target.value
                replaceParams((params) => {
                  if (value === "all") {
                    params.delete("departmentId")
                  } else {
                    params.set("departmentId", value)
                  }
                  params.delete("page")
                })
              }}
              aria-label="Department"
            >
              <option value="all">All departments</option>
              {(departmentsQuery.data?.items ?? []).map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </NativeSelect>
            <NativeSelect
              value={employmentStatus ?? "all"}
              onChange={(event) => {
                const value = event.target.value
                replaceParams((params) => {
                  if (value === "all") {
                    params.delete("status")
                  } else {
                    params.set("status", value)
                  }
                  params.delete("page")
                })
              }}
              aria-label="Status"
            >
              <option value="all">All statuses</option>
              {EMPLOYMENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {EMPLOYMENT_STATUS_LABELS[status]}
                </option>
              ))}
            </NativeSelect>
          </div>
          <ButtonGroup>
            <Button
              variant={view === "grid" ? "default" : "outline"}
              size="sm"
              onClick={() =>
                replaceParams((params) => {
                  params.delete("view")
                })
              }
            >
              <LayoutGrid />
              Grid
            </Button>
            <Button
              variant={view === "table" ? "default" : "outline"}
              size="sm"
              onClick={() =>
                replaceParams((params) => {
                  params.set("view", "table")
                })
              }
            >
              <Table2 />
              Table
            </Button>
          </ButtonGroup>
        </div>

        {query.isLoading ? (
          <LoadingSkeleton rows={6} />
        ) : query.isError ? (
          <QueryErrorState
            message={getErrorMessage(query.error, "Unable to load employees")}
            onRetry={() => query.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Users}
            title={hasFilters ? "No people match" : "No employees yet"}
            description={
              hasFilters
                ? "Try a different search or clear the filters."
                : "Add the first employee to start the people directory."
            }
            action={
              hasFilters ? null : (
                <Can permission={PERMISSIONS.EMPLOYEES_MANAGE}>
                  <Button nativeButton={false} render={<Link href={paths.employeeNew} />}>
                    Add employee
                  </Button>
                </Can>
              )
            }
          />
        ) : view === "grid" ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((employee) => (
                <EmployeeCard
                  key={employee.id}
                  employee={employee}
                  onActivate={(item) => setPending({ employee: item, action: "activate" })}
                  onDeactivate={(item) => setPending({ employee: item, action: "deactivate" })}
                />
              ))}
            </div>
            <ListPagination
              page={query.data?.page ?? page}
              totalPages={query.data?.totalPages ?? 1}
              total={query.data?.total ?? 0}
              onPageChange={setPage}
            />
          </>
        ) : (
          <>
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Designation</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((employee) => (
                      <TableRow key={employee.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{employee.fullName}</p>
                            <p className="text-xs text-muted-foreground">{employee.employeeCode}</p>
                          </div>
                        </TableCell>
                        <TableCell>{employee.designation?.title ?? "—"}</TableCell>
                        <TableCell>{employee.department?.name ?? "—"}</TableCell>
                        <TableCell>
                          <StatusBadge
                            label={statusLabel(employee.employmentStatus)}
                            tone={statusTone(employee.employmentStatus)}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              nativeButton={false}
                              variant="ghost"
                              size="sm"
                              render={<Link href={employeePath(employee.id)} />}
                            >
                              View
                            </Button>
                            <Can permission={PERMISSIONS.EMPLOYEES_MANAGE}>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={<Link href={employeeEditPath(employee.id)} />}
                              >
                                Edit
                              </Button>
                            </Can>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <ListPagination
              page={query.data?.page ?? page}
              totalPages={query.data?.totalPages ?? 1}
              total={query.data?.total ?? 0}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(pending)}
        onOpenChange={(open) => {
          if (!open && !working) {
            setPending(null)
          }
        }}
        title={
          pending?.action === "deactivate" ? "Deactivate this employee?" : "Activate this employee?"
        }
        description={
          pending
            ? pending.action === "deactivate"
              ? `${pending.employee.fullName} will lose access until they are activated again.`
              : `${pending.employee.fullName} will be able to sign in again.`
            : "Update this employee."
        }
        confirmLabel={pending?.action === "deactivate" ? "Deactivate" : "Activate"}
        tone={pending?.action === "deactivate" ? "danger" : "default"}
        confirming={working}
        onConfirm={confirmStatus}
      />
    </PageContainer>
  )
}

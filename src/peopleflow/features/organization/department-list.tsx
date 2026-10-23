"use client"

import { useState } from "react"
import Link from "next/link"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Building2, Plus } from "lucide-react"
import { toast } from "sonner"

import { Can } from "@hr/components/auth/can"
import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { ConfirmDialog } from "@hr/components/shared/confirm-dialog"
import { EmptyState } from "@hr/components/shared/empty-state"
import { LoadingSkeleton } from "@hr/components/shared/loading-state"
import { StatusBadge } from "@hr/components/shared/status-badge"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent } from "@hr/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@hr/components/ui/table"
import { PERMISSIONS } from "@hr/constants/permissions"
import { departmentEditPath, paths } from "@hr/constants/paths"
import { ListFilters, useListParams, useListQueryState } from "@hr/features/organization/list-filters"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { dashboardKeys } from "@hr/services/dashboard"
import { getErrorMessage } from "@hr/services/http"
import {
  deleteDepartment,
  listDepartments,
  organizationKeys,
} from "@hr/services/organization"
import type { Department } from "@hr/types/organization"

export function DepartmentList() {
  const queryClient = useQueryClient()
  const { page, search, isActive } = useListQueryState()
  const { setPage } = useListParams()
  const [pendingDelete, setPendingDelete] = useState<Department | null>(null)
  const [deleting, setDeleting] = useState(false)

  const query = useQuery({
    queryKey: organizationKeys.departments({ search, isActive, page, limit: 10 }),
    queryFn: () => listDepartments({ search, isActive, page, limit: 10 }),
  })

  const items = query.data?.items ?? []
  const hasFilters = Boolean(search || isActive)

  async function confirmDelete() {
    if (!pendingDelete) {
      return
    }

    setDeleting(true)

    try {
      await deleteDepartment(pendingDelete.id)
      await queryClient.invalidateQueries({ queryKey: ["departments"] })
      await queryClient.invalidateQueries({ queryKey: dashboardKeys.summary })
      toast.success("Department deleted")
      setPendingDelete(null)
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete this department"))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        title="Departments"
        description="Teams and reporting structure for this organization."
        actions={
          <Can permission={PERMISSIONS.DEPARTMENTS_MANAGE}>
            <Button nativeButton={false} render={<Link href={paths.departmentNew} />}>
              <Plus />
              Add department
            </Button>
          </Can>
        }
      />

      <div className="space-y-4">
        <ListFilters searchPlaceholder="Search departments" />

        {query.isLoading ? (
          <LoadingSkeleton rows={6} />
        ) : query.isError ? (
          <QueryErrorState
            message={getErrorMessage(query.error, "Unable to load departments")}
            onRetry={() => query.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Building2}
            title={hasFilters ? "No departments match" : "No departments yet"}
            description={
              hasFilters
                ? "Try a different search or clear the status filter."
                : "Create the first department to start organizing teams."
            }
            action={
              hasFilters ? null : (
                <Can permission={PERMISSIONS.DEPARTMENTS_MANAGE}>
                  <Button nativeButton={false} render={<Link href={paths.departmentNew} />}>
                    Add department
                  </Button>
                </Can>
              )
            }
          />
        ) : (
          <>
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Code</TableHead>
                      <TableHead>Head</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((department) => (
                      <TableRow key={department.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{department.name}</p>
                            {department.description ? (
                              <p className="max-w-xs truncate text-xs text-muted-foreground">
                                {department.description}
                              </p>
                            ) : null}
                          </div>
                        </TableCell>
                        <TableCell>{department.code}</TableCell>
                        <TableCell>{department.head?.name ?? "—"}</TableCell>
                        <TableCell>
                          <StatusBadge
                            label={department.isActive ? "Active" : "Inactive"}
                            tone={department.isActive ? "success" : "muted"}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Can permission={PERMISSIONS.DEPARTMENTS_MANAGE}>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={<Link href={departmentEditPath(department.id)} />}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setPendingDelete(department)}
                              >
                                Delete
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
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open && !deleting) {
            setPendingDelete(null)
          }
        }}
        title="Delete this department?"
        description={
          pendingDelete
            ? `${pendingDelete.name} will be removed. Designations in this department must be reassigned first.`
            : "This department will be removed."
        }
        confirmLabel="Delete"
        tone="danger"
        confirming={deleting}
        onConfirm={confirmDelete}
      />
    </PageContainer>
  )
}

"use client"

import { useState } from "react"
import Link from "next/link"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { IdCard, Plus } from "lucide-react"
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
import { designationEditPath, paths } from "@hr/constants/paths"
import { ListFilters, useListParams, useListQueryState } from "@hr/features/organization/list-filters"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { getErrorMessage } from "@hr/services/http"
import {
  deleteDesignation,
  listDepartments,
  listDesignations,
  organizationKeys,
} from "@hr/services/organization"
import type { Designation } from "@hr/types/organization"

export function DesignationList() {
  const queryClient = useQueryClient()
  const { page, search, isActive, departmentId } = useListQueryState()
  const { replaceParams, setPage } = useListParams()
  const [pendingDelete, setPendingDelete] = useState<Designation | null>(null)
  const [deleting, setDeleting] = useState(false)

  const departmentsQuery = useQuery({
    queryKey: organizationKeys.departments({ limit: 50, page: 1 }),
    queryFn: () => listDepartments({ limit: 50, page: 1 }),
  })

  const query = useQuery({
    queryKey: organizationKeys.designations({
      search,
      isActive,
      departmentId,
      page,
      limit: 10,
    }),
    queryFn: () =>
      listDesignations({
        search,
        isActive,
        departmentId,
        page,
        limit: 10,
      }),
  })

  const items = query.data?.items ?? []
  const hasFilters = Boolean(search || isActive || departmentId)

  async function confirmDelete() {
    if (!pendingDelete) {
      return
    }

    setDeleting(true)

    try {
      await deleteDesignation(pendingDelete.id)
      await queryClient.invalidateQueries({ queryKey: ["designations"] })
      toast.success("Designation deleted")
      setPendingDelete(null)
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete this designation"))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        title="Designations"
        description="Job titles grouped by department."
        actions={
          <Can permission={PERMISSIONS.DESIGNATIONS_MANAGE}>
            <Button nativeButton={false} render={<Link href={paths.designationNew} />}>
              <Plus />
              Add designation
            </Button>
          </Can>
        }
      />

      <div className="space-y-4">
        <ListFilters
          searchPlaceholder="Search designations"
          extra={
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
          }
        />

        {query.isLoading ? (
          <LoadingSkeleton rows={6} />
        ) : query.isError ? (
          <QueryErrorState
            message={getErrorMessage(query.error, "Unable to load designations")}
            onRetry={() => query.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={IdCard}
            title={hasFilters ? "No designations match" : "No designations yet"}
            description={
              hasFilters
                ? "Try a different search or clear the filters."
                : "Create the first job title for this organization."
            }
            action={
              hasFilters ? null : (
                <Can permission={PERMISSIONS.DESIGNATIONS_MANAGE}>
                  <Button nativeButton={false} render={<Link href={paths.designationNew} />}>
                    Add designation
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
                      <TableHead>Title</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((designation) => (
                      <TableRow key={designation.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{designation.title}</p>
                            {designation.description ? (
                              <p className="max-w-xs truncate text-xs text-muted-foreground">
                                {designation.description}
                              </p>
                            ) : null}
                          </div>
                        </TableCell>
                        <TableCell>{designation.department?.name ?? "—"}</TableCell>
                        <TableCell>
                          <StatusBadge
                            label={designation.isActive ? "Active" : "Inactive"}
                            tone={designation.isActive ? "success" : "muted"}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Can permission={PERMISSIONS.DESIGNATIONS_MANAGE}>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={<Link href={designationEditPath(designation.id)} />}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setPendingDelete(designation)}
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
        title="Delete this designation?"
        description={
          pendingDelete
            ? `${pendingDelete.title} will be removed from this organization.`
            : "This designation will be removed."
        }
        confirmLabel="Delete"
        tone="danger"
        confirming={deleting}
        onConfirm={confirmDelete}
      />
    </PageContainer>
  )
}

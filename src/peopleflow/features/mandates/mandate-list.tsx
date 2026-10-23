"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { ClipboardList, Plus } from "lucide-react"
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
import {
  MANDATE_PRIORITIES,
  MANDATE_PRIORITY_LABELS,
  MANDATE_STATUS_LABELS,
  MANDATE_STATUSES,
  mandatePriorityTone,
  mandateStatusTone,
  type MandatePriority,
  type MandateStatus,
} from "@hr/constants/mandates"
import { PERMISSIONS } from "@hr/constants/permissions"
import { mandateEditPath, careerJobPath, paths } from "@hr/constants/paths"
import { NativeSelect } from "@hr/features/organization/native-select"
import { ListFilters, useListParams } from "@hr/features/organization/list-filters"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { clientKeys, listClients } from "@hr/services/clients"
import { getErrorMessage } from "@hr/services/http"
import { deleteMandate, listMandates, mandateKeys, updateMandate } from "@hr/services/mandates"
import { recruitmentKeys } from "@hr/services/recruitment"
import type { RecruitmentMandate } from "@hr/types/mandates"

export function MandateList() {
  const queryClient = useQueryClient()
  const { searchParams, replaceParams, setPage } = useListParams()
  const [pendingDelete, setPendingDelete] = useState<RecruitmentMandate | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [publishingId, setPublishingId] = useState<string | null>(null)

  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)
  const search = searchParams.get("q") ?? undefined
  const status = (searchParams.get("status") || undefined) as MandateStatus | undefined
  const priority = (searchParams.get("priority") || undefined) as MandatePriority | undefined
  const clientId = searchParams.get("clientId") || undefined
  const agreementId = searchParams.get("agreementId") || undefined

  const queryInput = useMemo(
    () => ({ search, status, priority, clientId, agreementId, page, limit: 10 }),
    [agreementId, clientId, page, priority, search, status]
  )

  const query = useQuery({
    queryKey: mandateKeys.list(queryInput),
    queryFn: () => listMandates(queryInput),
  })

  const clientsQuery = useQuery({
    queryKey: clientKeys.list({ limit: 50 }),
    queryFn: () => listClients({ limit: 50 }),
  })

  const items = query.data?.items ?? []
  const hasFilters = Boolean(search || status || priority || clientId || agreementId)
  const newQuery = new URLSearchParams()
  if (clientId) newQuery.set("clientId", clientId)
  if (agreementId) newQuery.set("agreementId", agreementId)
  const serialized = newQuery.toString()
  const newHref = serialized ? `${paths.mandateNew}?${serialized}` : paths.mandateNew

  async function confirmDelete() {
    if (!pendingDelete) {
      return
    }

    setDeleting(true)
    try {
      await deleteMandate(pendingDelete.id)
      await queryClient.invalidateQueries({ queryKey: mandateKeys.all })
      toast.success("Mandate deleted")
      setPendingDelete(null)
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete this mandate"))
    } finally {
      setDeleting(false)
    }
  }

  async function publishMandate(mandate: RecruitmentMandate) {
    setPublishingId(mandate.id)
    try {
      await updateMandate(mandate.id, { status: "OPEN", isPublic: true })
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: mandateKeys.all }),
        queryClient.invalidateQueries({ queryKey: recruitmentKeys.all }),
      ])
      toast.success("Role published to the career page")
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to publish this mandate"))
    } finally {
      setPublishingId(null)
    }
  }

  async function togglePublic(mandate: RecruitmentMandate, isPublic: boolean) {
    setPublishingId(mandate.id)
    try {
      await updateMandate(mandate.id, {
        status: isPublic ? "OPEN" : mandate.status,
        isPublic,
      })
      await queryClient.invalidateQueries({ queryKey: mandateKeys.all })
      toast.success(isPublic ? "Listed on the career page" : "Removed from the career page")
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to update career page listing"))
    } finally {
      setPublishingId(null)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Recruitment consultancy"
        title="Recruitment mandates"
        description="Open a mandate, enable Publish to Career Page, then preview /careers in a new tab."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              nativeButton={false}
              variant="outline"
              render={<Link href={paths.careers} target="_blank" rel="noopener noreferrer" />}
            >
              View Career Page
            </Button>
            <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
              <Button nativeButton={false} render={<Link href={newHref} />}>
                <Plus />
                Add mandate
              </Button>
            </Can>
          </div>
        }
      />

      <div className="space-y-4">
        <ListFilters
          searchPlaceholder="Search position or mandate number"
          extra={
            <>
              <NativeSelect
                value={clientId ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    params.delete("agreementId")
                    if (event.target.value === "all") params.delete("clientId")
                    else params.set("clientId", event.target.value)
                  })
                }}
              >
                <option value="all">All clients</option>
                {(clientsQuery.data?.items ?? []).map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.companyName}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                value={status ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("status")
                    else params.set("status", event.target.value)
                  })
                }}
              >
                <option value="all">All statuses</option>
                {MANDATE_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {MANDATE_STATUS_LABELS[value]}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                value={priority ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("priority")
                    else params.set("priority", event.target.value)
                  })
                }}
              >
                <option value="all">All priorities</option>
                {MANDATE_PRIORITIES.map((value) => (
                  <option key={value} value={value}>
                    {MANDATE_PRIORITY_LABELS[value]}
                  </option>
                ))}
              </NativeSelect>
            </>
          }
        />

        {query.isLoading ? (
          <LoadingSkeleton rows={6} />
        ) : query.isError ? (
          <QueryErrorState
            message={getErrorMessage(query.error, "Unable to load mandates")}
            onRetry={() => query.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title={hasFilters ? "No mandates match" : "No mandates yet"}
            description={
              hasFilters
                ? "Try a different search or clear the filters."
                : "Create a mandate against an active client agreement."
            }
            action={
              hasFilters ? null : (
                <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                  <Button nativeButton={false} render={<Link href={newHref} />}>
                    Add mandate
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
                      <TableHead>Mandate</TableHead>
                      <TableHead>Client</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((mandate) => (
                      <TableRow key={mandate.id}>
                        <TableCell>
                          <p className="font-medium">{mandate.position}</p>
                          <p className="text-xs text-muted-foreground">
                            {mandate.mandateNumber}
                            {mandate.agreement?.agreementNumber
                              ? ` · ${mandate.agreement.agreementNumber}`
                              : ""}
                            {` · ${mandate.vacancies} opening${mandate.vacancies === 1 ? "" : "s"}`}
                          </p>
                        </TableCell>
                        <TableCell>{mandate.client?.companyName || "—"}</TableCell>
                        <TableCell>
                          {[mandate.location, mandate.workModeLabel].filter(Boolean).join(" · ") ||
                            "—"}
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={mandate.priorityLabel}
                            tone={mandatePriorityTone(mandate.priority)}
                          />
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={mandate.statusLabel}
                            tone={mandateStatusTone(mandate.status)}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              nativeButton={false}
                              variant="ghost"
                              size="sm"
                              render={
                                <Link
                                  href={mandate.published ? careerJobPath(mandate.id) : paths.careers}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                />
                              }
                            >
                              View Career Page
                            </Button>
                            <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                              {mandate.published ? (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  disabled={publishingId === mandate.id}
                                  onClick={() => void togglePublic(mandate, false)}
                                >
                                  Unpublish
                                </Button>
                              ) : (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  disabled={publishingId === mandate.id}
                                  onClick={() => void publishMandate(mandate)}
                                >
                                  {publishingId === mandate.id ? "Publishing" : "Publish to Career Page"}
                                </Button>
                              )}
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={<Link href={mandateEditPath(mandate.id)} />}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setPendingDelete(mandate)}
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
        title="Delete this mandate?"
        description={
          pendingDelete
            ? `${pendingDelete.mandateNumber} (${pendingDelete.position}) will be removed.`
            : "This mandate will be removed."
        }
        confirmLabel="Delete"
        tone="danger"
        confirming={deleting}
        onConfirm={confirmDelete}
      />
    </PageContainer>
  )
}

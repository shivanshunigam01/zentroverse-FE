"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { FileText, Plus } from "lucide-react"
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
  AGREEMENT_FEE_TYPE_LABELS,
  AGREEMENT_STATUS_LABELS,
  AGREEMENT_STATUSES,
  agreementStatusTone,
  type AgreementStatus,
} from "@hr/constants/agreements"
import { PERMISSIONS } from "@hr/constants/permissions"
import { agreementEditPath, paths } from "@hr/constants/paths"
import { NativeSelect } from "@hr/features/organization/native-select"
import { ListFilters, useListParams } from "@hr/features/organization/list-filters"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { agreementKeys, deleteAgreement, listAgreements } from "@hr/services/agreements"
import { clientKeys, listClients } from "@hr/services/clients"
import { getErrorMessage } from "@hr/services/http"
import type { ClientAgreement } from "@hr/types/agreements"

function feeLabel(agreement: ClientAgreement) {
  const fee = agreement.commercialTerms.recruitmentFee
  if (agreement.commercialTerms.feeType === "PERCENTAGE") {
    return `${fee}%`
  }
  return `₹${fee.toLocaleString("en-IN")}`
}

export function AgreementList() {
  const queryClient = useQueryClient()
  const { searchParams, replaceParams, setPage } = useListParams()
  const [pendingDelete, setPendingDelete] = useState<ClientAgreement | null>(null)
  const [deleting, setDeleting] = useState(false)

  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)
  const search = searchParams.get("q") ?? undefined
  const status = (searchParams.get("status") || undefined) as AgreementStatus | undefined
  const clientId = searchParams.get("clientId") || undefined

  const queryInput = useMemo(
    () => ({ search, status, clientId, page, limit: 10 }),
    [clientId, page, search, status]
  )

  const query = useQuery({
    queryKey: agreementKeys.list(queryInput),
    queryFn: () => listAgreements(queryInput),
  })

  const clientsQuery = useQuery({
    queryKey: clientKeys.list({ limit: 50 }),
    queryFn: () => listClients({ limit: 50 }),
  })

  const items = query.data?.items ?? []
  const hasFilters = Boolean(search || status || clientId)
  const newHref = clientId ? `${paths.agreementNew}?clientId=${clientId}` : paths.agreementNew

  async function confirmDelete() {
    if (!pendingDelete) {
      return
    }

    setDeleting(true)
    try {
      await deleteAgreement(pendingDelete.id)
      await queryClient.invalidateQueries({ queryKey: agreementKeys.all })
      toast.success("Agreement deleted")
      setPendingDelete(null)
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete this agreement"))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Recruitment consultancy"
        title="Client agreements"
        description="Commercial terms, ownership windows, and replacement cover for hiring companies."
        actions={
          <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
            <Button nativeButton={false} render={<Link href={newHref} />}>
              <Plus />
              Add agreement
            </Button>
          </Can>
        }
      />

      <div className="space-y-4">
        <ListFilters
          searchPlaceholder="Search agreement number"
          extra={
            <>
              <NativeSelect
                value={clientId ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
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
                {AGREEMENT_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {AGREEMENT_STATUS_LABELS[value]}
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
            message={getErrorMessage(query.error, "Unable to load agreements")}
            onRetry={() => query.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={FileText}
            title={hasFilters ? "No agreements match" : "No agreements yet"}
            description={
              hasFilters
                ? "Try a different search or clear the filters."
                : "Record the first client agreement to lock commercial terms."
            }
            action={
              hasFilters ? null : (
                <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                  <Button nativeButton={false} render={<Link href={newHref} />}>
                    Add agreement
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
                      <TableHead>Agreement</TableHead>
                      <TableHead>Client</TableHead>
                      <TableHead>Term</TableHead>
                      <TableHead>Fee</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((agreement) => (
                      <TableRow key={agreement.id}>
                        <TableCell>
                          <p className="font-medium">{agreement.agreementNumber}</p>
                          <p className="text-xs text-muted-foreground">
                            {agreement.ownershipPeriodMonths} mo ownership ·{" "}
                            {agreement.replacementPeriodDays} day replacement
                          </p>
                        </TableCell>
                        <TableCell>{agreement.client?.companyName || "—"}</TableCell>
                        <TableCell>
                          {agreement.effectiveDate || "—"}
                          {agreement.expiryDate ? ` → ${agreement.expiryDate}` : ""}
                        </TableCell>
                        <TableCell>
                          <p>{feeLabel(agreement)}</p>
                          <p className="text-xs text-muted-foreground">
                            {AGREEMENT_FEE_TYPE_LABELS[agreement.commercialTerms.feeType]} ·{" "}
                            {agreement.commercialTerms.paymentTermsDays} days
                          </p>
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={agreement.statusLabel}
                            tone={agreementStatusTone(agreement.status)}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={
                                  <Link
                                    href={`${paths.mandates}?clientId=${agreement.clientId}&agreementId=${agreement.id}`}
                                  />
                                }
                              >
                                Mandates
                              </Button>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={<Link href={agreementEditPath(agreement.id)} />}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setPendingDelete(agreement)}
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
        title="Delete this agreement?"
        description={
          pendingDelete
            ? `${pendingDelete.agreementNumber} will be removed. Active agreements must be terminated first.`
            : "This agreement will be removed."
        }
        confirmLabel="Delete"
        tone="danger"
        confirming={deleting}
        onConfirm={confirmDelete}
      />
    </PageContainer>
  )
}

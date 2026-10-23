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
  INVOICE_STATUS_LABELS,
  INVOICE_STATUSES,
  invoiceStatusTone,
  type InvoiceStatus,
} from "@hr/constants/invoices"
import { PERMISSIONS } from "@hr/constants/permissions"
import { invoiceEditPath, paths } from "@hr/constants/paths"
import { NativeSelect } from "@hr/features/organization/native-select"
import { ListFilters, useListParams } from "@hr/features/organization/list-filters"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { getErrorMessage } from "@hr/services/http"
import { clientKeys, listClients } from "@hr/services/clients"
import { deleteInvoice, invoiceKeys, listInvoices } from "@hr/services/invoices"
import type { Invoice } from "@hr/types/invoices"

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value)
}

export function InvoiceList() {
  const queryClient = useQueryClient()
  const { searchParams, replaceParams, setPage } = useListParams()
  const [pendingDelete, setPendingDelete] = useState<Invoice | null>(null)
  const [working, setWorking] = useState(false)

  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)
  const search = searchParams.get("q") || undefined
  const clientId = searchParams.get("clientId") || undefined
  const joiningId = searchParams.get("joiningId") || undefined
  const status = (searchParams.get("status") || undefined) as InvoiceStatus | undefined

  const queryInput = useMemo(
    () => ({
      search,
      clientId,
      joiningId,
      status: INVOICE_STATUSES.includes(status as InvoiceStatus) ? status : undefined,
      page,
      limit: 10,
    }),
    [clientId, joiningId, page, search, status]
  )

  const query = useQuery({
    queryKey: invoiceKeys.list(queryInput),
    queryFn: () => listInvoices(queryInput),
  })

  const clientsQuery = useQuery({
    queryKey: clientKeys.list({ limit: 50 }),
    queryFn: () => listClients({ limit: 50 }),
  })

  const items = query.data?.items ?? []
  const hasFilters = Boolean(search || clientId || joiningId || queryInput.status)
  const newParams = new URLSearchParams()
  if (clientId) newParams.set("clientId", clientId)
  if (joiningId) newParams.set("joiningId", joiningId)
  const serialized = newParams.toString()
  const newHref = serialized ? `${paths.invoiceNew}?${serialized}` : paths.invoiceNew

  async function confirmDelete() {
    if (!pendingDelete) return
    setWorking(true)
    try {
      await deleteInvoice(pendingDelete.id)
      await queryClient.invalidateQueries({ queryKey: invoiceKeys.all })
      toast.success("Invoice deleted")
      setPendingDelete(null)
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete this invoice"))
    } finally {
      setWorking(false)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Recruitment consultancy"
        title="Invoices"
        description="Track billed amount, payments received, and outstanding balance."
        actions={
          <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
            <Button nativeButton={false} render={<Link href={newHref} />}>
              <Plus />
              Record invoice
            </Button>
          </Can>
        }
      />

      <div className="space-y-4">
        <ListFilters
          searchPlaceholder="Filter by client or status"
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
                value={queryInput.status ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("status")
                    else params.set("status", event.target.value)
                  })
                }}
              >
                <option value="all">All statuses</option>
                {INVOICE_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {INVOICE_STATUS_LABELS[value]}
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
            message={getErrorMessage(query.error, "Unable to load invoices")}
            onRetry={() => query.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={FileText}
            title={hasFilters ? "No invoices match" : "No invoices yet"}
            description={
              hasFilters
                ? "Try a different filter."
                : "Record an invoice after a candidate joins."
            }
            action={
              hasFilters ? null : (
                <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                  <Button nativeButton={false} render={<Link href={newHref} />}>
                    Record invoice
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
                      <TableHead>Invoice</TableHead>
                      <TableHead>Client</TableHead>
                      <TableHead>Fee / GST / Total</TableHead>
                      <TableHead>Due</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((invoice) => (
                      <TableRow key={invoice.id}>
                        <TableCell>
                          <p className="font-medium">{invoice.invoiceNumber}</p>
                          <p className="text-xs text-muted-foreground">{invoice.invoiceDate || "—"}</p>
                        </TableCell>
                        <TableCell>
                          <p>{invoice.client?.companyName || "—"}</p>
                        </TableCell>
                        <TableCell>
                          <p>
                            Fee {formatMoney(invoice.professionalFee ?? invoice.amount)} · GST{" "}
                            {formatMoney(invoice.gstAmount ?? 0)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Total {formatMoney(invoice.amount)} · outstanding{" "}
                            {formatMoney(invoice.outstandingAmount)}
                          </p>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm">{invoice.dueDate || "—"}</p>
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={invoice.statusLabel}
                            tone={invoiceStatusTone(invoice.status)}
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
                                  <Link href={`${paths.payments}?invoiceId=${invoice.id}`} />
                                }
                              >
                                Payment
                              </Button>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={<Link href={invoiceEditPath(invoice.id)} />}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setPendingDelete(invoice)}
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
          if (!open && !working) setPendingDelete(null)
        }}
        title="Delete this invoice?"
        description="This invoice will be removed."
        confirmLabel="Delete"
        tone="danger"
        confirming={working}
        onConfirm={confirmDelete}
      />
    </PageContainer>
  )
}

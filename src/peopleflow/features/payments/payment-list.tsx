"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Banknote, Plus } from "lucide-react"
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
  PAYMENT_METHOD_LABELS,
  PAYMENT_METHODS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUSES,
  paymentStatusTone,
  type PaymentMethod,
  type PaymentStatus,
} from "@hr/constants/payments"
import { PERMISSIONS } from "@hr/constants/permissions"
import { paymentEditPath, paths } from "@hr/constants/paths"
import { NativeSelect } from "@hr/features/organization/native-select"
import { ListFilters, useListParams } from "@hr/features/organization/list-filters"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { getErrorMessage } from "@hr/services/http"
import { invoiceKeys, listInvoices } from "@hr/services/invoices"
import { deletePayment, listPayments, paymentKeys } from "@hr/services/payments"
import type { InvoicePayment } from "@hr/types/payments"

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value)
}

export function PaymentList() {
  const queryClient = useQueryClient()
  const { searchParams, replaceParams, setPage } = useListParams()
  const [pendingDelete, setPendingDelete] = useState<InvoicePayment | null>(null)
  const [working, setWorking] = useState(false)

  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)
  const search = searchParams.get("q") || undefined
  const invoiceId = searchParams.get("invoiceId") || undefined
  const status = (searchParams.get("status") || undefined) as PaymentStatus | undefined
  const paymentMethod = (searchParams.get("paymentMethod") || undefined) as PaymentMethod | undefined

  const queryInput = useMemo(
    () => ({
      search,
      invoiceId,
      status: PAYMENT_STATUSES.includes(status as PaymentStatus) ? status : undefined,
      paymentMethod: PAYMENT_METHODS.includes(paymentMethod as PaymentMethod)
        ? paymentMethod
        : undefined,
      page,
      limit: 10,
    }),
    [invoiceId, page, paymentMethod, search, status]
  )

  const query = useQuery({
    queryKey: paymentKeys.list(queryInput),
    queryFn: () => listPayments(queryInput),
  })

  const invoicesQuery = useQuery({
    queryKey: invoiceKeys.list({ limit: 50 }),
    queryFn: () => listInvoices({ limit: 50 }),
  })

  const items = query.data?.items ?? []
  const hasFilters = Boolean(search || invoiceId || queryInput.status || queryInput.paymentMethod)
  const newParams = new URLSearchParams()
  if (invoiceId) newParams.set("invoiceId", invoiceId)
  const serialized = newParams.toString()
  const newHref = serialized ? `${paths.paymentNew}?${serialized}` : paths.paymentNew

  async function confirmDelete() {
    if (!pendingDelete) return
    setWorking(true)
    try {
      await deletePayment(pendingDelete.id)
      await queryClient.invalidateQueries({ queryKey: paymentKeys.all })
      await queryClient.invalidateQueries({ queryKey: invoiceKeys.all })
      toast.success("Payment deleted")
      setPendingDelete(null)
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete this payment"))
    } finally {
      setWorking(false)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Recruitment consultancy"
        title="Payments"
        description="Record invoice receipts. Completed payments update paid and outstanding amounts."
        actions={
          <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
            <Button nativeButton={false} render={<Link href={newHref} />}>
              <Plus />
              Record payment
            </Button>
          </Can>
        }
      />

      <div className="space-y-4">
        <ListFilters
          searchPlaceholder="Filter by invoice, method, or status"
          extra={
            <>
              <NativeSelect
                value={invoiceId ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("invoiceId")
                    else params.set("invoiceId", event.target.value)
                  })
                }}
              >
                <option value="all">All invoices</option>
                {(invoicesQuery.data?.items ?? []).map((invoice) => (
                  <option key={invoice.id} value={invoice.id}>
                    {invoice.invoiceNumber}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                value={queryInput.paymentMethod ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("paymentMethod")
                    else params.set("paymentMethod", event.target.value)
                  })
                }}
              >
                <option value="all">All methods</option>
                {PAYMENT_METHODS.map((value) => (
                  <option key={value} value={value}>
                    {PAYMENT_METHOD_LABELS[value]}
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
                {PAYMENT_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {PAYMENT_STATUS_LABELS[value]}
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
            message={getErrorMessage(query.error, "Unable to load payments")}
            onRetry={() => query.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Banknote}
            title={hasFilters ? "No payments match" : "No payments yet"}
            description={
              hasFilters
                ? "Try a different filter."
                : "Record a payment against an invoice to update the outstanding balance."
            }
            action={
              hasFilters ? null : (
                <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                  <Button nativeButton={false} render={<Link href={newHref} />}>
                    Record payment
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
                      <TableHead>Payment</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell>
                          <p className="font-medium">{payment.invoice?.invoiceNumber || "—"}</p>
                          <p className="text-xs text-muted-foreground">
                            Outstanding {formatMoney(payment.invoice?.outstandingAmount ?? 0)}
                          </p>
                        </TableCell>
                        <TableCell>
                          <p>{formatMoney(payment.amount)}</p>
                          <p className="text-xs text-muted-foreground">{payment.paymentDate || "—"}</p>
                        </TableCell>
                        <TableCell>
                          <p>{payment.paymentMethodLabel}</p>
                          <p className="text-xs text-muted-foreground">
                            {payment.transactionReference || "No reference"}
                          </p>
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={payment.statusLabel}
                            tone={paymentStatusTone(payment.status)}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={<Link href={paymentEditPath(payment.id)} />}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setPendingDelete(payment)}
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
        title="Delete this payment?"
        description="The invoice paid and outstanding amounts will be recalculated."
        confirmLabel="Delete"
        tone="danger"
        confirming={working}
        onConfirm={confirmDelete}
      />
    </PageContainer>
  )
}

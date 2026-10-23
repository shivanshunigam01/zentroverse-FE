"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Briefcase, Plus } from "lucide-react"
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
  CLIENT_KYC_LABELS,
  CLIENT_KYC_STATUSES,
  CLIENT_ONBOARDING_LABELS,
  CLIENT_ONBOARDING_STATUSES,
  CLIENT_STATUS_LABELS,
  CLIENT_STATUSES,
  clientKycTone,
  clientStatusTone,
  type ClientKycStatus,
  type ClientOnboardingStatus,
  type ClientStatus,
} from "@hr/constants/clients"
import { PERMISSIONS } from "@hr/constants/permissions"
import { clientEditPath, paths } from "@hr/constants/paths"
import { NativeSelect } from "@hr/features/organization/native-select"
import { ListFilters, useListParams } from "@hr/features/organization/list-filters"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { clientKeys, deleteClient, listClients } from "@hr/services/clients"
import { getErrorMessage } from "@hr/services/http"
import type { Client } from "@hr/types/clients"

export function ClientList() {
  const queryClient = useQueryClient()
  const { searchParams, replaceParams, setPage } = useListParams()
  const [pendingDelete, setPendingDelete] = useState<Client | null>(null)
  const [deleting, setDeleting] = useState(false)

  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)
  const search = searchParams.get("q") ?? undefined
  const status = (searchParams.get("status") || undefined) as ClientStatus | undefined
  const onboardingStatus = (searchParams.get("onboarding") || undefined) as
    | ClientOnboardingStatus
    | undefined
  const KYCStatus = (searchParams.get("kyc") || undefined) as ClientKycStatus | undefined

  const queryInput = useMemo(
    () => ({ search, status, onboardingStatus, KYCStatus, page, limit: 10 }),
    [KYCStatus, onboardingStatus, page, search, status]
  )

  const query = useQuery({
    queryKey: clientKeys.list(queryInput),
    queryFn: () => listClients(queryInput),
  })

  const items = query.data?.items ?? []
  const hasFilters = Boolean(search || status || onboardingStatus || KYCStatus)

  async function confirmDelete() {
    if (!pendingDelete) {
      return
    }

    setDeleting(true)
    try {
      await deleteClient(pendingDelete.id)
      await queryClient.invalidateQueries({ queryKey: clientKeys.all })
      toast.success("Client deleted")
      setPendingDelete(null)
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete this client"))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Recruitment consultancy"
        title="Clients"
        description="Onboard hiring companies, track KYC, and keep commercial contacts in one place."
        actions={
          <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
            <Button nativeButton={false} render={<Link href={paths.clientNew} />}>
              <Plus />
              Add client
            </Button>
          </Can>
        }
      />

      <div className="space-y-4">
        <ListFilters
          searchPlaceholder="Search company, GST, city"
          extra={
            <>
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
                {CLIENT_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {CLIENT_STATUS_LABELS[value]}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                value={onboardingStatus ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("onboarding")
                    else params.set("onboarding", event.target.value)
                  })
                }}
              >
                <option value="all">All onboarding</option>
                {CLIENT_ONBOARDING_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {CLIENT_ONBOARDING_LABELS[value]}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                value={KYCStatus ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("kyc")
                    else params.set("kyc", event.target.value)
                  })
                }}
              >
                <option value="all">All KYC</option>
                {CLIENT_KYC_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {CLIENT_KYC_LABELS[value]}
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
            message={getErrorMessage(query.error, "Unable to load clients")}
            onRetry={() => query.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title={hasFilters ? "No clients match" : "No clients yet"}
            description={
              hasFilters
                ? "Try a different search or clear the filters."
                : "Add the first hiring company to start the consultancy workflow."
            }
            action={
              hasFilters ? null : (
                <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                  <Button nativeButton={false} render={<Link href={paths.clientNew} />}>
                    Add client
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
                      <TableHead>Company</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Onboarding</TableHead>
                      <TableHead>KYC</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((client) => (
                      <TableRow key={client.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{client.companyName}</p>
                            <p className="text-xs text-muted-foreground">
                              {client.legalEntityName || client.industry || client.GSTNumber || "—"}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          {[client.city, client.state, client.country].filter(Boolean).join(", ") ||
                            "—"}
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={client.statusLabel}
                            tone={clientStatusTone(client.status)}
                          />
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={CLIENT_ONBOARDING_LABELS[client.onboardingStatus]}
                            tone={
                              client.onboardingStatus === "COMPLETED"
                                ? "success"
                                : client.onboardingStatus === "REJECTED"
                                  ? "danger"
                                  : "warning"
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={CLIENT_KYC_LABELS[client.KYCStatus]}
                            tone={clientKycTone(client.KYCStatus)}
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
                                  <Link href={`${paths.agreements}?clientId=${client.id}`} />
                                }
                              >
                                Agreements
                              </Button>
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={<Link href={clientEditPath(client.id)} />}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setPendingDelete(client)}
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
        title="Delete this client?"
        description={
          pendingDelete
            ? `${pendingDelete.companyName} will be removed. Mandates must be cleared first.`
            : "This client will be removed."
        }
        confirmLabel="Delete"
        tone="danger"
        confirming={deleting}
        onConfirm={confirmDelete}
      />
    </PageContainer>
  )
}

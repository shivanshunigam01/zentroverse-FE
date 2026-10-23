"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { ShieldCheck, Plus } from "lucide-react"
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
  CONSENT_RECORD_STATUS_LABELS,
  consentRecordTone,
} from "@hr/constants/candidates"
import { PERMISSIONS } from "@hr/constants/permissions"
import { consentEditPath, paths } from "@hr/constants/paths"
import { NativeSelect } from "@hr/features/organization/native-select"
import { ListFilters, useListParams } from "@hr/features/organization/list-filters"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { candidateKeys, listConsultancyCandidates } from "@hr/services/candidates"
import { consentKeys, deleteConsent, listConsents, updateConsent } from "@hr/services/consents"
import { getErrorMessage } from "@hr/services/http"
import { listMandates, mandateKeys } from "@hr/services/mandates"
import type { CandidateConsent } from "@hr/types/consents"

export function ConsentList() {
  const queryClient = useQueryClient()
  const { searchParams, replaceParams, setPage } = useListParams()
  const [pendingDelete, setPendingDelete] = useState<CandidateConsent | null>(null)
  const [pendingWithdraw, setPendingWithdraw] = useState<CandidateConsent | null>(null)
  const [working, setWorking] = useState(false)

  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)
  const search = searchParams.get("q") || undefined
  const candidateId = searchParams.get("candidateId") || undefined
  const mandateId = searchParams.get("mandateId") || undefined
  const given = searchParams.get("given") as "true" | "false" | undefined

  const queryInput = useMemo(
    () => ({
      search,
      candidateId,
      mandateId,
      consentGiven: given === "true" || given === "false" ? given : undefined,
      page,
      limit: 10,
    }),
    [candidateId, given, mandateId, page, search]
  )

  const query = useQuery({
    queryKey: consentKeys.list(queryInput),
    queryFn: () => listConsents(queryInput),
  })

  const candidatesQuery = useQuery({
    queryKey: candidateKeys.list({ limit: 50 }),
    queryFn: () => listConsultancyCandidates({ limit: 50 }),
  })

  const mandatesQuery = useQuery({
    queryKey: mandateKeys.list({ limit: 50 }),
    queryFn: () => listMandates({ limit: 50 }),
  })

  const items = query.data?.items ?? []
  const hasFilters = Boolean(search || candidateId || mandateId || given)
  const newParams = new URLSearchParams()
  if (candidateId) newParams.set("candidateId", candidateId)
  if (mandateId) newParams.set("mandateId", mandateId)
  const serialized = newParams.toString()
  const newHref = serialized ? `${paths.consentNew}?${serialized}` : paths.consentNew

  async function confirmDelete() {
    if (!pendingDelete) return
    setWorking(true)
    try {
      await deleteConsent(pendingDelete.id)
      await queryClient.invalidateQueries({ queryKey: consentKeys.all })
      toast.success("Consent deleted")
      setPendingDelete(null)
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete this consent"))
    } finally {
      setWorking(false)
    }
  }

  async function confirmWithdraw() {
    if (!pendingWithdraw) return
    setWorking(true)
    try {
      await updateConsent(pendingWithdraw.id, { consentGiven: false })
      await queryClient.invalidateQueries({ queryKey: consentKeys.all })
      toast.success("Consent withdrawn")
      setPendingWithdraw(null)
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to withdraw this consent"))
    } finally {
      setWorking(false)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Recruitment consultancy"
        title="Candidate consent"
        description="Record purpose-specific consent against a mandate, with expiry and withdrawal."
        actions={
          <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
            <Button nativeButton={false} render={<Link href={newHref} />}>
              <Plus />
              Record consent
            </Button>
          </Can>
        }
      />

      <div className="space-y-4">
        <ListFilters
          searchPlaceholder="Filter by candidate or mandate below"
          extra={
            <>
              <NativeSelect
                value={candidateId ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("candidateId")
                    else params.set("candidateId", event.target.value)
                  })
                }}
              >
                <option value="all">All candidates</option>
                {(candidatesQuery.data?.items ?? []).map((candidate) => (
                  <option key={candidate.id} value={candidate.id}>
                    {candidate.name}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                value={mandateId ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("mandateId")
                    else params.set("mandateId", event.target.value)
                  })
                }}
              >
                <option value="all">All mandates</option>
                {(mandatesQuery.data?.items ?? []).map((mandate) => (
                  <option key={mandate.id} value={mandate.id}>
                    {mandate.mandateNumber} · {mandate.position}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                value={given ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("given")
                    else params.set("given", event.target.value)
                  })
                }}
              >
                <option value="all">All records</option>
                <option value="true">Active</option>
                <option value="false">Withdrawn</option>
              </NativeSelect>
            </>
          }
        />

        {query.isLoading ? (
          <LoadingSkeleton rows={6} />
        ) : query.isError ? (
          <QueryErrorState
            message={getErrorMessage(query.error, "Unable to load consent records")}
            onRetry={() => query.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title={hasFilters ? "No consent records match" : "No consent recorded yet"}
            description={
              hasFilters
                ? "Try a different filter."
                : "Record consent before submitting a candidate against a mandate."
            }
            action={
              hasFilters ? null : (
                <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                  <Button nativeButton={false} render={<Link href={newHref} />}>
                    Record consent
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
                      <TableHead>Candidate</TableHead>
                      <TableHead>Mandate</TableHead>
                      <TableHead>Purpose</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((consent) => (
                      <TableRow key={consent.id}>
                        <TableCell>
                          <p className="font-medium">{consent.candidate?.name || "—"}</p>
                          <p className="text-xs text-muted-foreground">
                            {consent.consentMethodLabel}
                            {consent.consentDate ? ` · ${consent.consentDate}` : ""}
                          </p>
                        </TableCell>
                        <TableCell>
                          {consent.mandate
                            ? `${consent.mandate.mandateNumber} · ${consent.mandate.position}`
                            : "—"}
                        </TableCell>
                        <TableCell>{consent.consentPurposeLabel}</TableCell>
                        <TableCell>
                          <StatusBadge
                            label={CONSENT_RECORD_STATUS_LABELS[consent.status]}
                            tone={consentRecordTone(consent.status)}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Can permission={PERMISSIONS.RECRUITMENT_MANAGE}>
                              {consent.status === "ACTIVE" ? (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setPendingWithdraw(consent)}
                                >
                                  Withdraw
                                </Button>
                              ) : null}
                              <Button
                                nativeButton={false}
                                variant="ghost"
                                size="sm"
                                render={<Link href={consentEditPath(consent.id)} />}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setPendingDelete(consent)}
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
        title="Delete this consent record?"
        description="This consent log will be removed."
        confirmLabel="Delete"
        tone="danger"
        confirming={working}
        onConfirm={confirmDelete}
      />

      <ConfirmDialog
        open={Boolean(pendingWithdraw)}
        onOpenChange={(open) => {
          if (!open && !working) setPendingWithdraw(null)
        }}
        title="Withdraw this consent?"
        description="The candidate will no longer have active consent for this mandate."
        confirmLabel="Withdraw"
        tone="danger"
        confirming={working}
        onConfirm={confirmWithdraw}
      />
    </PageContainer>
  )
}

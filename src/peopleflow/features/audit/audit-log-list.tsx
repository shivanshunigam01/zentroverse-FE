"use client"

import { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { History } from "lucide-react"

import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { EmptyState } from "@hr/components/shared/empty-state"
import { LoadingSkeleton } from "@hr/components/shared/loading-state"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent } from "@hr/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@hr/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@hr/components/ui/table"
import {
  AUDIT_ACTION_LABELS,
  AUDIT_ACTIONS,
  AUDIT_MODULE_LABELS,
  AUDIT_MODULES,
  type AuditAction,
  type AuditModule,
} from "@hr/constants/audit"
import { NativeSelect } from "@hr/features/organization/native-select"
import { ListFilters, useListParams } from "@hr/features/organization/list-filters"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { getErrorMessage } from "@hr/services/http"
import { auditKeys, listAuditLogs } from "@hr/services/audit"
import type { AuditLog } from "@hr/types/audit"

function formatWhen(value: string) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

function prettyJson(value: unknown) {
  if (value == null) return "—"
  try {
    return JSON.stringify(value, null, 2)
  } catch {
    return String(value)
  }
}

export function AuditLogList() {
  const { searchParams, replaceParams, setPage } = useListParams()
  const [selected, setSelected] = useState<AuditLog | null>(null)

  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)
  const search = searchParams.get("q") || undefined
  const module = (searchParams.get("module") || undefined) as AuditModule | undefined
  const action = (searchParams.get("action") || undefined) as AuditAction | undefined

  const queryInput = useMemo(
    () => ({
      search,
      module: AUDIT_MODULES.includes(module as AuditModule) ? module : undefined,
      action: AUDIT_ACTIONS.includes(action as AuditAction) ? action : undefined,
      page,
      limit: 20,
    }),
    [action, module, page, search]
  )

  const query = useQuery({
    queryKey: auditKeys.list(queryInput),
    queryFn: () => listAuditLogs(queryInput),
  })

  const items = query.data?.items ?? []
  const hasFilters = Boolean(search || queryInput.module || queryInput.action)

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Recruitment consultancy"
        title="Audit log"
        description="Important create, update, and status changes. Passwords and secrets are never stored."
      />

      <div className="space-y-4">
        <ListFilters
          searchPlaceholder="Filter by module or action"
          extra={
            <>
              <NativeSelect
                value={queryInput.module ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("module")
                    else params.set("module", event.target.value)
                  })
                }}
              >
                <option value="all">All modules</option>
                {AUDIT_MODULES.map((value) => (
                  <option key={value} value={value}>
                    {AUDIT_MODULE_LABELS[value]}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                value={queryInput.action ?? "all"}
                onChange={(event) => {
                  replaceParams((params) => {
                    params.delete("page")
                    if (event.target.value === "all") params.delete("action")
                    else params.set("action", event.target.value)
                  })
                }}
              >
                <option value="all">All actions</option>
                {AUDIT_ACTIONS.map((value) => (
                  <option key={value} value={value}>
                    {AUDIT_ACTION_LABELS[value]}
                  </option>
                ))}
              </NativeSelect>
            </>
          }
        />

        {query.isLoading ? (
          <LoadingSkeleton rows={8} />
        ) : query.isError ? (
          <QueryErrorState
            message={getErrorMessage(query.error, "Unable to load the audit log")}
            onRetry={() => query.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={History}
            title={hasFilters ? "No audit entries match" : "No audit entries yet"}
            description={
              hasFilters
                ? "Try a different module or action."
                : "Important recruitment actions will appear here as they happen."
            }
          />
        ) : (
          <>
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>When</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Module</TableHead>
                      <TableHead>Action</TableHead>
                      <TableHead>Record</TableHead>
                      <TableHead className="text-right">Details</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell>
                          <p>{formatWhen(log.createdAt)}</p>
                          <p className="text-xs text-muted-foreground">{log.ipAddress || "—"}</p>
                        </TableCell>
                        <TableCell>
                          <p className="font-medium">{log.user?.name || "—"}</p>
                          <p className="text-xs text-muted-foreground">{log.user?.email || ""}</p>
                        </TableCell>
                        <TableCell>{log.moduleLabel}</TableCell>
                        <TableCell>{log.actionLabel}</TableCell>
                        <TableCell className="font-mono text-xs">{log.recordId}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" onClick={() => setSelected(log)}>
                            View
                          </Button>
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

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent size="lg" className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selected?.moduleLabel} · {selected?.actionLabel}
            </DialogTitle>
            <DialogDescription>
              {selected?.user?.name || "User"} · {formatWhen(selected?.createdAt ?? "")}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-sm font-medium">Previous</p>
              <pre className="overflow-auto rounded-md bg-muted p-3 text-xs whitespace-pre-wrap">
                {prettyJson(selected?.previousData)}
              </pre>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">New</p>
              <pre className="overflow-auto rounded-md bg-muted p-3 text-xs whitespace-pre-wrap">
                {prettyJson(selected?.newData)}
              </pre>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </PageContainer>
  )
}

"use client"

import { useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { FileText } from "lucide-react"

import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { EmptyState } from "@hr/components/shared/empty-state"
import { LoadingSkeleton } from "@hr/components/shared/loading-state"
import { StatCard } from "@hr/components/shared/stat-card"
import { Alert, AlertDescription, AlertTitle } from "@hr/components/ui/alert"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@hr/components/ui/dialog"
import { Input } from "@hr/components/ui/input"
import {
  DOCUMENT_STATUSES,
  DOCUMENT_STATUS_LABELS,
  DOCUMENT_TYPES,
  DOCUMENT_TYPE_LABELS,
} from "@hr/constants/documents"
import { PERMISSIONS } from "@hr/constants/permissions"
import { DocumentCards } from "@hr/features/documents/document-cards"
import { DocumentUploadForm } from "@hr/features/documents/document-upload-form"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { useAccess } from "@hr/hooks/use-access"
import { dashboardKeys } from "@hr/services/dashboard"
import { deleteDocument, documentKeys, listDocuments } from "@hr/services/documents"
import { getErrorMessage } from "@hr/services/http"
import type { DocumentStatus, DocumentType } from "@hr/types/documents"

export function DocumentsView({ employeeId }: { employeeId?: string } = {}) {
  const queryClient = useQueryClient()
  const { can, canAny } = useAccess()
  const canUpload = canAny([PERMISSIONS.DOCUMENTS_MANAGE, PERMISSIONS.DOCUMENTS_READ_SELF])
  const canDelete = canAny([PERMISSIONS.DOCUMENTS_MANAGE, PERMISSIONS.DOCUMENTS_READ_SELF])
  const showEmployee = can(PERMISSIONS.DOCUMENTS_READ) && !employeeId

  const [uploadOpen, setUploadOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [type, setType] = useState<DocumentType | "all">("all")
  const [status, setStatus] = useState<DocumentStatus | "all">("all")
  const [page, setPage] = useState(1)

  const query = {
    employeeId,
    search: search.trim() || undefined,
    type: type === "all" ? undefined : type,
    status: status === "all" ? undefined : status,
    page,
    limit: 12,
  }

  const listQuery = useQuery({
    queryKey: documentKeys.list(query),
    queryFn: () => listDocuments(query),
  })

  async function invalidate() {
    await queryClient.invalidateQueries({ queryKey: documentKeys.all })
    await queryClient.invalidateQueries({ queryKey: dashboardKeys.summary })
  }

  const summary = listQuery.data?.summary
  const expiring = summary?.expiring ?? 0
  const expired = summary?.expired ?? 0

  return (
    <div className="space-y-6">
      {listQuery.data && (expiring > 0 || expired > 0) ? (
        <Alert variant="warning">
          <FileText />
          <AlertTitle>Expiry watch</AlertTitle>
          <AlertDescription>
            {expired > 0 ? `${expired} expired` : null}
            {expired > 0 && expiring > 0 ? " · " : null}
            {expiring > 0 ? `${expiring} expiring within 30 days` : null}
            . Open a card to review or replace the file.
          </AlertDescription>
        </Alert>
      ) : null}

      {summary ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Documents" value={String(summary.total)} hint="In this scope" />
          <StatCard
            label="Expiring soon"
            value={String(summary.expiring)}
            hint="Next 30 days"
            icon={FileText}
          />
          <StatCard label="Expired" value={String(summary.expired)} hint="Needs a replacement" />
        </div>
      ) : null}

      <Card>
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Files</CardTitle>
            <CardDescription>PDFs, letters, and ID copies stored privately.</CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            {canUpload ? <Button onClick={() => setUploadOpen(true)}>Upload</Button> : null}
            <Input
              placeholder="Search name"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              className="w-40"
            />
            <NativeSelect
              value={type}
              onChange={(event) => {
                setType(event.target.value as DocumentType | "all")
                setPage(1)
              }}
            >
              <option value="all">All types</option>
              {DOCUMENT_TYPES.map((item) => (
                <option key={item} value={item}>
                  {DOCUMENT_TYPE_LABELS[item]}
                </option>
              ))}
            </NativeSelect>
            <NativeSelect
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as DocumentStatus | "all")
                setPage(1)
              }}
            >
              <option value="all">All statuses</option>
              {DOCUMENT_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {DOCUMENT_STATUS_LABELS[item]}
                </option>
              ))}
            </NativeSelect>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {listQuery.isLoading ? <LoadingSkeleton rows={4} /> : null}
          {listQuery.isError ? (
            <QueryErrorState
              title="Could not load documents"
              message={getErrorMessage(listQuery.error, "Unable to load documents")}
              onRetry={() => void listQuery.refetch()}
            />
          ) : null}
          {listQuery.data ? (
            <>
              {listQuery.data.items.length === 0 && listQuery.data.summary.total === 0 ? (
                <EmptyState
                  icon={FileText}
                  title="No documents yet"
                  description="Upload a resume, ID, or letter. Files stay scoped to the people you can access."
                  action={
                    canUpload ? (
                      <Button onClick={() => setUploadOpen(true)}>Upload document</Button>
                    ) : null
                  }
                />
              ) : (
                <DocumentCards
                  documents={listQuery.data.items}
                  showEmployee={showEmployee}
                  canDelete={canDelete}
                  onDelete={async (id) => {
                    await deleteDocument(id)
                    await invalidate()
                  }}
                  empty="No documents match these filters."
                />
              )}
              <ListPagination
                page={listQuery.data.page}
                totalPages={listQuery.data.totalPages}
                total={listQuery.data.total}
                onPageChange={setPage}
              />
            </>
          ) : null}
        </CardContent>
      </Card>

      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent size="md">
          <DialogHeader>
            <DialogTitle>Upload document</DialogTitle>
            <DialogDescription>
              Files are stored privately. Only people with access to this record can open them.
            </DialogDescription>
          </DialogHeader>
          <DocumentUploadForm
            employeeId={employeeId}
            onSuccess={() => setUploadOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}

export function DocumentsPageView() {
  return (
    <PageContainer width="wide">
      <PageHeader
        title="Documents"
        description="Store employee files, watch expiry dates, and open them when you need them."
      />
      <DocumentsView />
    </PageContainer>
  )
}

"use client"

import { FileText } from "lucide-react"
import { toast } from "sonner"

import { ConfirmDialog } from "@hr/components/shared/confirm-dialog"
import { StatusBadge } from "@hr/components/shared/status-badge"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import {
  DOCUMENT_STATUS_LABELS,
  DOCUMENT_TYPE_LABELS,
  documentStatusTone,
  documentTypeTone,
} from "@hr/constants/documents"
import { formatFileSize } from "@hr/features/documents/helpers"
import { getErrorMessage } from "@hr/services/http"
import { getDocumentFile } from "@hr/services/documents"
import { useState } from "react"
import type { EmployeeDocument } from "@hr/types/documents"

export function DocumentCards({
  documents,
  showEmployee = false,
  canDelete = false,
  onDelete,
  empty = "No documents in this view.",
}: {
  documents: EmployeeDocument[]
  showEmployee?: boolean
  canDelete?: boolean
  onDelete?: (id: string) => Promise<void>
  empty?: string
}) {
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [working, setWorking] = useState(false)
  const [openingId, setOpeningId] = useState<string | null>(null)

  if (documents.length === 0) {
    return <p className="px-1 py-6 text-sm text-muted-foreground">{empty}</p>
  }

  async function openFile(id: string) {
    setOpeningId(id)
    try {
      const access = await getDocumentFile(id)
      window.open(access.url, "_blank", "noopener,noreferrer")
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to open this document"))
    } finally {
      setOpeningId(null)
    }
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {documents.map((document) => (
          <Card key={document.id} className="flex flex-col">
            <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
              <div className="flex min-w-0 items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <FileText className="size-4" />
                </span>
                <div className="min-w-0">
                  <CardTitle className="truncate text-base">{document.name}</CardTitle>
                  <CardDescription>
                    {showEmployee && document.employee
                      ? `${document.employee.name} · ${formatFileSize(document.fileSize)}`
                      : formatFileSize(document.fileSize)}
                  </CardDescription>
                </div>
              </div>
              <StatusBadge
                label={DOCUMENT_STATUS_LABELS[document.status]}
                tone={documentStatusTone(document.status)}
              />
            </CardHeader>
            <CardContent className="mt-auto space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge
                  label={DOCUMENT_TYPE_LABELS[document.type]}
                  tone={documentTypeTone(document.type)}
                />
                {document.expiryLabel ? (
                  <span className="text-xs text-muted-foreground">
                    Expires {document.expiryLabel}
                  </span>
                ) : (
                  <span className="text-xs text-muted-foreground">No expiry</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={openingId === document.id}
                  onClick={() => void openFile(document.id)}
                >
                  {openingId === document.id ? "Opening" : "View"}
                </Button>
                {canDelete ? (
                  <Button size="sm" variant="ghost" onClick={() => setPendingId(document.id)}>
                    Delete
                  </Button>
                ) : null}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(pendingId)}
        onOpenChange={(open) => {
          if (!open && !working) setPendingId(null)
        }}
        title="Delete this document?"
        description="The file will be removed from storage. This cannot be undone."
        confirmLabel="Delete"
        tone="danger"
        confirming={working}
        onConfirm={async () => {
          if (!pendingId || !onDelete) return
          setWorking(true)
          try {
            await onDelete(pendingId)
            toast.success("Document deleted")
            setPendingId(null)
          } catch (error) {
            toast.error(getErrorMessage(error, "Unable to delete this document"))
          } finally {
            setWorking(false)
          }
        }}
      />
    </>
  )
}

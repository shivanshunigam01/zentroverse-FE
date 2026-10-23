"use client"

import { useState } from "react"
import { toast } from "sonner"

import { ConfirmDialog } from "@hr/components/shared/confirm-dialog"
import { StatusBadge } from "@hr/components/shared/status-badge"
import { Button } from "@hr/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@hr/components/ui/table"
import { LEAVE_STATUS_LABELS, leaveStatusTone } from "@hr/constants/leave"
import { getErrorMessage } from "@hr/services/http"
import type { LeaveRequest } from "@hr/types/leave"

export function LeaveHistoryTable({
  requests,
  showEmployee = false,
  canCancel = false,
  onCancel,
  empty = "No leave requests in this view.",
}: {
  requests: LeaveRequest[]
  showEmployee?: boolean
  canCancel?: boolean
  onCancel?: (id: string) => Promise<void>
  empty?: string
}) {
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [working, setWorking] = useState(false)

  if (requests.length === 0) {
    return <p className="px-1 py-6 text-sm text-muted-foreground">{empty}</p>
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            {showEmployee ? <TableHead>Person</TableHead> : null}
            <TableHead>Type</TableHead>
            <TableHead>Dates</TableHead>
            <TableHead>Days</TableHead>
            <TableHead>Status</TableHead>
            {canCancel ? <TableHead className="text-right">Action</TableHead> : null}
          </TableRow>
        </TableHeader>
        <TableBody>
          {requests.map((request) => (
            <TableRow key={request.id}>
              {showEmployee ? (
                <TableCell className="font-medium">
                  {request.employee?.name ?? "Unknown"}
                </TableCell>
              ) : null}
              <TableCell>{request.leaveType?.name ?? "Leave"}</TableCell>
              <TableCell>
                <div>
                  <p>{request.range}</p>
                  {request.reason ? (
                    <p className="max-w-xs truncate text-xs text-muted-foreground">{request.reason}</p>
                  ) : null}
                </div>
              </TableCell>
              <TableCell>{request.totalDays}</TableCell>
              <TableCell>
                <StatusBadge
                  label={LEAVE_STATUS_LABELS[request.status]}
                  tone={leaveStatusTone(request.status)}
                />
              </TableCell>
              {canCancel ? (
                <TableCell className="text-right">
                  {request.status === "pending" ? (
                    <Button variant="ghost" size="sm" onClick={() => setPendingId(request.id)}>
                      Cancel
                    </Button>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </TableCell>
              ) : null}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <ConfirmDialog
        open={Boolean(pendingId)}
        onOpenChange={(open) => {
          if (!open && !working) setPendingId(null)
        }}
        title="Cancel this request?"
        description="Pending leave will be withdrawn. Approved leave cannot be cancelled here."
        confirmLabel="Cancel request"
        tone="danger"
        confirming={working}
        onConfirm={async () => {
          if (!pendingId || !onCancel) return
          setWorking(true)
          try {
            await onCancel(pendingId)
            toast.success("Leave request cancelled")
            setPendingId(null)
          } catch (error) {
            toast.error(getErrorMessage(error, "Unable to cancel this request"))
          } finally {
            setWorking(false)
          }
        }}
      />
    </>
  )
}

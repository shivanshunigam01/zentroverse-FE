"use client"

import { useState } from "react"
import { AlertCircle } from "lucide-react"
import { toast } from "sonner"

import { StatusBadge } from "@hr/components/shared/status-badge"
import { Alert, AlertDescription } from "@hr/components/ui/alert"
import { Button } from "@hr/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@hr/components/ui/dialog"
import { Field, FieldLabel } from "@hr/components/ui/field"
import { Textarea } from "@hr/components/ui/textarea"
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

export function LeaveApprovalsTable({
  requests,
  onApprove,
  onReject,
}: {
  requests: LeaveRequest[]
  onApprove: (id: string, comment?: string) => Promise<void>
  onReject: (id: string, comment?: string) => Promise<void>
}) {
  const [decision, setDecision] = useState<{ id: string; action: "approve" | "reject" } | null>(
    null
  )
  const [comment, setComment] = useState("")
  const [working, setWorking] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (requests.length === 0) {
    return <p className="px-1 py-6 text-sm text-muted-foreground">No pending requests.</p>
  }

  async function submit() {
    if (!decision) return
    setWorking(true)
    setError(null)
    try {
      if (decision.action === "approve") {
        await onApprove(decision.id, comment || undefined)
        toast.success("Leave approved")
      } else {
        await onReject(decision.id, comment || undefined)
        toast.success("Leave declined")
      }
      setDecision(null)
      setComment("")
    } catch (err) {
      setError(getErrorMessage(err, "Unable to update this request"))
    } finally {
      setWorking(false)
    }
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Person</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Dates</TableHead>
            <TableHead>Days</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Review</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {requests.map((request) => (
            <TableRow key={request.id}>
              <TableCell>
                <div>
                  <p className="font-medium">{request.employee?.name ?? "Unknown"}</p>
                  <p className="text-xs text-muted-foreground">
                    {request.employee?.department ?? request.employee?.employeeCode}
                  </p>
                </div>
              </TableCell>
              <TableCell>{request.leaveType?.name ?? "Leave"}</TableCell>
              <TableCell>
                <div>
                  <p>{request.range}</p>
                  <p className="max-w-xs truncate text-xs text-muted-foreground">{request.reason}</p>
                </div>
              </TableCell>
              <TableCell>{request.totalDays}</TableCell>
              <TableCell>
                <StatusBadge
                  label={LEAVE_STATUS_LABELS[request.status]}
                  tone={leaveStatusTone(request.status)}
                />
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setDecision({ id: request.id, action: "reject" })
                      setComment("")
                      setError(null)
                    }}
                  >
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      setDecision({ id: request.id, action: "approve" })
                      setComment("")
                      setError(null)
                    }}
                  >
                    Approve
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog
        open={Boolean(decision)}
        onOpenChange={(open) => {
          if (!open && !working) {
            setDecision(null)
            setComment("")
            setError(null)
          }
        }}
      >
        <DialogContent size="md">
          <DialogHeader>
            <DialogTitle>
              {decision?.action === "approve" ? "Approve leave" : "Reject leave"}
            </DialogTitle>
            <DialogDescription>
              {decision?.action === "approve"
                ? "This will deduct the days from the employee’s remaining balance."
                : "The request stays unused and the employee keeps their balance."}
            </DialogDescription>
          </DialogHeader>
          {error ? (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}
          <Field>
            <FieldLabel htmlFor="leave-comment">Comment</FieldLabel>
            <Textarea
              id="leave-comment"
              rows={3}
              placeholder="Share the reason for this decision"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
            />
          </Field>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={working}
              onClick={() => {
                setDecision(null)
                setComment("")
              }}
            >
              Back
            </Button>
            <Button
              variant={decision?.action === "reject" ? "destructive" : "default"}
              disabled={working}
              onClick={() => void submit()}
            >
              {working ? "Working" : decision?.action === "approve" ? "Approve" : "Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

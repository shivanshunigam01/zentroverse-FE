"use client"

import { useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { AlertCircle } from "lucide-react"
import { toast } from "sonner"

import { Alert, AlertDescription } from "@hr/components/ui/alert"
import { Button } from "@hr/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import {
  DOCUMENT_ACCEPT,
  DOCUMENT_MAX_BYTES,
  DOCUMENT_TYPES,
  DOCUMENT_TYPE_LABELS,
} from "@hr/constants/documents"
import { NativeSelect } from "@hr/features/organization/native-select"
import { PERMISSIONS } from "@hr/constants/permissions"
import { useAccess } from "@hr/hooks/use-access"
import { employeeKeys, listEmployees } from "@hr/services/employees"
import { documentKeys, uploadDocument } from "@hr/services/documents"
import { dashboardKeys } from "@hr/services/dashboard"
import { getErrorMessage } from "@hr/services/http"
import type { DocumentType } from "@hr/types/documents"

export function DocumentUploadForm({
  employeeId,
  onSuccess,
}: {
  employeeId?: string
  onSuccess?: () => void
}) {
  const queryClient = useQueryClient()
  const { can } = useAccess()
  const canPickEmployee = can(PERMISSIONS.DOCUMENTS_MANAGE) && !employeeId
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [targetEmployeeId, setTargetEmployeeId] = useState(employeeId ?? "")
  const [type, setType] = useState<DocumentType>("resume")
  const [name, setName] = useState("")
  const [expiryDate, setExpiryDate] = useState("")
  const [file, setFile] = useState<File | null>(null)

  const employeesQuery = useQuery({
    queryKey: employeeKeys.list({ page: 1, limit: 50, employmentStatus: "active" }),
    queryFn: () => listEmployees({ page: 1, limit: 50, employmentStatus: "active" }),
    enabled: canPickEmployee,
  })

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setFormError(null)

    if (!file) {
      setFormError("Choose a file to upload")
      return
    }

    if (file.size > DOCUMENT_MAX_BYTES) {
      setFormError("Files must be 10 MB or smaller")
      return
    }

    const body = new FormData()
    body.append("file", file)
    body.append("type", type)
    if (name.trim()) body.append("name", name.trim())
    if (expiryDate) body.append("expiryDate", expiryDate)
    const selectedEmployee = employeeId || targetEmployeeId
    if (selectedEmployee) body.append("employeeId", selectedEmployee)

    setSubmitting(true)
    try {
      await uploadDocument(body)
      toast.success("Document uploaded")
      await queryClient.invalidateQueries({ queryKey: documentKeys.all })
      await queryClient.invalidateQueries({ queryKey: dashboardKeys.summary })
      setName("")
      setExpiryDate("")
      setFile(null)
      onSuccess?.()
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to upload this document"))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="space-y-5" onSubmit={(event) => void onSubmit(event)}>
      {formError ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      ) : null}

      <FieldGroup>
        {canPickEmployee ? (
          <Field>
            <FieldLabel htmlFor="document-employee">Employee</FieldLabel>
            <NativeSelect
              id="document-employee"
              className="w-full min-w-0"
              value={targetEmployeeId}
              onChange={(event) => setTargetEmployeeId(event.target.value)}
              disabled={employeesQuery.isLoading}
            >
              <option value="">My profile</option>
              {(employeesQuery.data?.items ?? []).map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.fullName} · {employee.employeeCode}
                </option>
              ))}
            </NativeSelect>
          </Field>
        ) : null}

        <Field>
          <FieldLabel htmlFor="document-type">Type</FieldLabel>
          <NativeSelect
            id="document-type"
            className="w-full min-w-0"
            value={type}
            onChange={(event) => setType(event.target.value as DocumentType)}
          >
            {DOCUMENT_TYPES.map((item) => (
              <option key={item} value={item}>
                {DOCUMENT_TYPE_LABELS[item]}
              </option>
            ))}
          </NativeSelect>
        </Field>

        <Field>
          <FieldLabel htmlFor="document-name">Name</FieldLabel>
          <Input
            id="document-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Uses the file name if empty"
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="document-expiry">Expiry date</FieldLabel>
          <Input
            id="document-expiry"
            type="date"
            value={expiryDate}
            onChange={(event) => setExpiryDate(event.target.value)}
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="document-file" required>
            File
          </FieldLabel>
          <Input
            id="document-file"
            type="file"
            accept={DOCUMENT_ACCEPT}
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
          <p className="text-xs text-muted-foreground">PDF, Word, or image · 10 MB max</p>
        </Field>
      </FieldGroup>

      <div className="flex justify-end">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Uploading" : "Upload"}
        </Button>
      </div>
    </form>
  )
}

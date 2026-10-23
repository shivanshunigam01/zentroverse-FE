"use client"

import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { AlertCircle } from "lucide-react"
import { toast } from "sonner"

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
import { Field, FieldError, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import { Textarea } from "@hr/components/ui/textarea"
import { NativeSelect } from "@hr/features/organization/native-select"
import { assignAssetSchema, type AssignAssetValues } from "@hr/features/assets/schemas"
import { useAppForm } from "@hr/lib/form"
import { assignAsset } from "@hr/services/assets"
import { employeeKeys, listEmployees } from "@hr/services/employees"
import { getErrorMessage } from "@hr/services/http"
import type { InventoryAsset } from "@hr/types/assets"

export function AssignAssetDialog({
  asset,
  open,
  onOpenChange,
  onSaved,
}: {
  asset: InventoryAsset | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved: () => Promise<void>
}) {
  const [formError, setFormError] = useState<string | null>(null)
  const form = useAppForm(assignAssetSchema, {
    defaultValues: { employeeId: "", assignedDate: "", notes: "" },
  })

  const employeesQuery = useQuery({
    queryKey: employeeKeys.list({ page: 1, limit: 100, employmentStatus: "active" }),
    queryFn: () => listEmployees({ page: 1, limit: 100, employmentStatus: "active" }),
    enabled: open,
  })

  useEffect(() => {
    if (!open) return
    setFormError(null)
    form.reset({ employeeId: "", assignedDate: "", notes: "" })
  }, [form, open])

  const submitting = form.formState.isSubmitting

  async function onSubmit(values: AssignAssetValues) {
    if (!asset) return
    setFormError(null)
    try {
      await assignAsset(asset.id, {
        employeeId: values.employeeId,
        assignedDate: values.assignedDate || undefined,
        notes: values.notes || undefined,
      })
      toast.success("Asset assigned")
      await onSaved()
      onOpenChange(false)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to assign this asset"))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="md">
        <DialogHeader>
          <DialogTitle>Assign {asset?.name ?? "asset"}</DialogTitle>
          <DialogDescription>
            Only available items can be checked out. This marks the asset as assigned.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          {formError ? (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}
          <FieldGroup>
            <Field data-invalid={!!form.formState.errors.employeeId || undefined}>
              <FieldLabel htmlFor="assign-employee" required>
                Employee
              </FieldLabel>
              <NativeSelect
                id="assign-employee"
                className="w-full min-w-0"
                disabled={employeesQuery.isLoading}
                {...form.register("employeeId")}
              >
                <option value="">Select a person</option>
                {(employeesQuery.data?.items ?? []).map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.fullName} · {employee.employeeCode}
                  </option>
                ))}
              </NativeSelect>
              <FieldError errors={[form.formState.errors.employeeId]} />
            </Field>
            <Field data-invalid={!!form.formState.errors.assignedDate || undefined}>
              <FieldLabel htmlFor="assign-date">Assigned date</FieldLabel>
              <Input id="assign-date" type="date" {...form.register("assignedDate")} />
              <FieldError errors={[form.formState.errors.assignedDate]} />
            </Field>
            <Field data-invalid={!!form.formState.errors.notes || undefined}>
              <FieldLabel htmlFor="assign-notes">Notes</FieldLabel>
              <Textarea id="assign-notes" rows={3} placeholder="Handover notes" {...form.register("notes")} />
              <FieldError errors={[form.formState.errors.notes]} />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Assigning" : "Assign"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

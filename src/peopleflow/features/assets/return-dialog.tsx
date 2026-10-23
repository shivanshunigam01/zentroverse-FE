"use client"

import { useEffect, useState } from "react"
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
import { ASSET_CONDITION_LABELS, ASSET_CONDITIONS } from "@hr/constants/assets"
import { NativeSelect } from "@hr/features/organization/native-select"
import { returnAssetSchema, type ReturnAssetValues } from "@hr/features/assets/schemas"
import { useAppForm } from "@hr/lib/form"
import { returnAsset } from "@hr/services/assets"
import { getErrorMessage } from "@hr/services/http"
import type { InventoryAsset } from "@hr/types/assets"

export function ReturnAssetDialog({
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
  const form = useAppForm(returnAssetSchema, {
    defaultValues: {
      returnedDate: "",
      notes: "",
      condition: "good",
      nextStatus: "available",
    } satisfies ReturnAssetValues,
  })

  useEffect(() => {
    if (!open || !asset) return
    setFormError(null)
    form.reset({
      returnedDate: "",
      notes: "",
      condition: asset.condition,
      nextStatus: "available",
    })
  }, [asset, form, open])

  const submitting = form.formState.isSubmitting

  async function onSubmit(values: ReturnAssetValues) {
    if (!asset) return
    setFormError(null)
    try {
      await returnAsset(asset.id, {
        returnedDate: values.returnedDate || undefined,
        notes: values.notes || undefined,
        condition: values.condition,
        nextStatus: values.nextStatus,
      })
      toast.success("Asset returned")
      await onSaved()
      onOpenChange(false)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to return this asset"))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="md">
        <DialogHeader>
          <DialogTitle>Return {asset?.name ?? "asset"}</DialogTitle>
          <DialogDescription>
            Held by {asset?.currentAssignment?.employee?.name ?? "someone"}. This frees the asset
            for the next assignment.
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
            <Field data-invalid={!!form.formState.errors.returnedDate || undefined}>
              <FieldLabel htmlFor="return-date">Returned date</FieldLabel>
              <Input id="return-date" type="date" {...form.register("returnedDate")} />
              <FieldError errors={[form.formState.errors.returnedDate]} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="return-condition">Condition</FieldLabel>
                <NativeSelect
                  id="return-condition"
                  className="w-full min-w-0"
                  {...form.register("condition")}
                >
                  {ASSET_CONDITIONS.map((item) => (
                    <option key={item} value={item}>
                      {ASSET_CONDITION_LABELS[item]}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
              <Field>
                <FieldLabel htmlFor="return-next">Next status</FieldLabel>
                <NativeSelect id="return-next" className="w-full min-w-0" {...form.register("nextStatus")}>
                  <option value="available">Available</option>
                  <option value="maintenance">Maintenance</option>
                </NativeSelect>
              </Field>
            </div>
            <Field data-invalid={!!form.formState.errors.notes || undefined}>
              <FieldLabel htmlFor="return-notes">Notes</FieldLabel>
              <Textarea id="return-notes" rows={3} placeholder="Condition notes" {...form.register("notes")} />
              <FieldError errors={[form.formState.errors.notes]} />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Returning" : "Return asset"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

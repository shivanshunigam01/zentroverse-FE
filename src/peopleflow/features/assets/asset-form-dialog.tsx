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
import {
  ASSET_CATEGORIES,
  ASSET_CATEGORY_LABELS,
  ASSET_CONDITION_LABELS,
  ASSET_CONDITIONS,
} from "@hr/constants/assets"
import { NativeSelect } from "@hr/features/organization/native-select"
import { assetFormSchema, type AssetFormValues } from "@hr/features/assets/schemas"
import { useAppForm } from "@hr/lib/form"
import { createAsset, updateAsset } from "@hr/services/assets"
import { getErrorMessage } from "@hr/services/http"
import type { InventoryAsset } from "@hr/types/assets"

const emptyValues: AssetFormValues = {
  name: "",
  assetCode: "",
  category: "laptop",
  serialNumber: "",
  purchaseDate: "",
  condition: "good",
  status: "available",
}

export function AssetFormDialog({
  open,
  onOpenChange,
  asset,
  onSaved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  asset?: InventoryAsset | null
  onSaved: () => Promise<void>
}) {
  const [formError, setFormError] = useState<string | null>(null)
  const isEdit = Boolean(asset)
  const form = useAppForm(assetFormSchema, { defaultValues: emptyValues })

  useEffect(() => {
    if (!open) {
      return
    }

    setFormError(null)
    form.reset(
      asset
        ? {
            name: asset.name,
            assetCode: asset.assetCode,
            category: asset.category,
            serialNumber: asset.serialNumber,
            purchaseDate: asset.purchaseDate ?? "",
            condition: asset.condition,
            status: asset.status === "assigned" ? "available" : asset.status,
          }
        : emptyValues
    )
  }, [asset, form, open])

  const submitting = form.formState.isSubmitting
  const assigned = asset?.status === "assigned"

  async function onSubmit(values: AssetFormValues) {
    setFormError(null)
    const body = {
      name: values.name,
      assetCode: values.assetCode || undefined,
      category: values.category,
      serialNumber: values.serialNumber || undefined,
      purchaseDate: values.purchaseDate || undefined,
      condition: values.condition,
      status: assigned ? undefined : values.status,
    }

    try {
      if (asset) {
        await updateAsset(asset.id, body)
        toast.success("Asset updated")
      } else {
        await createAsset(body)
        toast.success("Asset added")
      }
      await onSaved()
      onOpenChange(false)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to save this asset"))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit asset" : "Add asset"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the catalog details. Status for assigned items changes when you return them."
              : "Leave the code blank to generate the next AST number."}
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
            <Field data-invalid={!!form.formState.errors.name || undefined}>
              <FieldLabel htmlFor="asset-name" required>
                Name
              </FieldLabel>
              <Input id="asset-name" placeholder="MacBook Pro 14" {...form.register("name")} />
              <FieldError errors={[form.formState.errors.name]} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="asset-code">Asset code</FieldLabel>
                <Input id="asset-code" placeholder="AST-0001" {...form.register("assetCode")} />
              </Field>
              <Field data-invalid={!!form.formState.errors.serialNumber || undefined}>
                <FieldLabel htmlFor="asset-serial">Serial number</FieldLabel>
                <Input id="asset-serial" placeholder="C02X1234ABCD" {...form.register("serialNumber")} />
                <FieldError errors={[form.formState.errors.serialNumber]} />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="asset-category">Category</FieldLabel>
                <NativeSelect id="asset-category" className="w-full min-w-0" {...form.register("category")}>
                  {ASSET_CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {ASSET_CATEGORY_LABELS[item]}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
              <Field>
                <FieldLabel htmlFor="asset-condition">Condition</FieldLabel>
                <NativeSelect
                  id="asset-condition"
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
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!form.formState.errors.purchaseDate || undefined}>
                <FieldLabel htmlFor="asset-purchased">Purchase date</FieldLabel>
                <Input id="asset-purchased" type="date" {...form.register("purchaseDate")} />
                <FieldError errors={[form.formState.errors.purchaseDate]} />
              </Field>
              <Field>
                <FieldLabel htmlFor="asset-status">Status</FieldLabel>
                <NativeSelect
                  id="asset-status"
                  className="w-full min-w-0"
                  disabled={assigned}
                  {...form.register("status")}
                >
                  <option value="available">Available</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="retired">Retired</option>
                </NativeSelect>
              </Field>
            </div>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving" : isEdit ? "Save changes" : "Add asset"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

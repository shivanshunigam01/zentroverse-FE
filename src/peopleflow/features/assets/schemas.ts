import { z } from "zod"

import { ASSET_CATEGORIES, ASSET_CONDITIONS } from "@hr/constants/assets"

export const assetFormSchema = z.object({
  name: z.string().trim().min(2, "Enter an asset name").max(120),
  assetCode: z.string().trim().max(20),
  category: z.enum(ASSET_CATEGORIES),
  serialNumber: z.string().trim().max(80),
  purchaseDate: z.string().trim(),
  condition: z.enum(ASSET_CONDITIONS),
  status: z.enum(["available", "maintenance", "retired"]),
})

export type AssetFormValues = z.infer<typeof assetFormSchema>

export const assignAssetSchema = z.object({
  employeeId: z.string().min(1, "Select an employee"),
  assignedDate: z.string().trim(),
  notes: z.string().trim().max(400),
})

export type AssignAssetValues = z.infer<typeof assignAssetSchema>

export const returnAssetSchema = z.object({
  returnedDate: z.string().trim(),
  notes: z.string().trim().max(400),
  condition: z.enum(ASSET_CONDITIONS),
  nextStatus: z.enum(["available", "maintenance"]),
})

export type ReturnAssetValues = z.infer<typeof returnAssetSchema>

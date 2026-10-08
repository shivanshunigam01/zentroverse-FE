import type { AssetCategory, AssetCondition, AssetStatus } from "@hr/types/assets"

export const ASSET_STATUSES = [
  "available",
  "assigned",
  "maintenance",
  "retired",
] as const satisfies readonly AssetStatus[]

export const ASSET_CONDITIONS = ["new", "good", "fair", "poor"] as const satisfies readonly AssetCondition[]

export const ASSET_CATEGORIES = [
  "laptop",
  "monitor",
  "phone",
  "tablet",
  "accessories",
  "furniture",
  "badge",
  "vehicle",
  "other",
] as const satisfies readonly AssetCategory[]

export const ASSET_STATUS_LABELS: Record<AssetStatus, string> = {
  available: "Available",
  assigned: "Assigned",
  maintenance: "Maintenance",
  retired: "Retired",
}

export const ASSET_CONDITION_LABELS: Record<AssetCondition, string> = {
  new: "New",
  good: "Good",
  fair: "Fair",
  poor: "Poor",
}

export const ASSET_CATEGORY_LABELS: Record<AssetCategory, string> = {
  laptop: "Laptop",
  monitor: "Monitor",
  phone: "Phone",
  tablet: "Tablet",
  accessories: "Accessories",
  furniture: "Furniture",
  badge: "Badge",
  vehicle: "Vehicle",
  other: "Other",
}

export function assetStatusTone(status: AssetStatus) {
  if (status === "available") return "success" as const
  if (status === "assigned") return "brand" as const
  if (status === "maintenance") return "warning" as const
  return "muted" as const
}

export function assetConditionTone(condition: AssetCondition) {
  if (condition === "new" || condition === "good") return "success" as const
  if (condition === "fair") return "warning" as const
  return "danger" as const
}

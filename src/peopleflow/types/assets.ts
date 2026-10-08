export type AssetStatus = "available" | "assigned" | "maintenance" | "retired"

export type AssetCondition = "new" | "good" | "fair" | "poor"

export type AssetCategory =
  | "laptop"
  | "monitor"
  | "phone"
  | "tablet"
  | "accessories"
  | "furniture"
  | "badge"
  | "vehicle"
  | "other"

export type AssignmentStatus = "active" | "returned"

export type AssetEmployee = {
  id: string
  name: string
  initials: string
  profileImage: string
  employeeCode: string
  department: string | null
}

export type AssetAssignment = {
  id: string
  assetId: string
  employeeId: string
  employee: AssetEmployee | null
  assignedDate: string
  assignedLabel: string
  returnedDate: string | null
  returnedLabel: string | null
  assignedBy: { id: string; name: string } | null
  status: AssignmentStatus
  notes: string
}

export type InventoryAsset = {
  id: string
  organizationId: string
  name: string
  assetCode: string
  category: AssetCategory
  serialNumber: string
  purchaseDate: string | null
  purchaseLabel: string | null
  condition: AssetCondition
  status: AssetStatus
  currentAssignment: AssetAssignment | null
  createdAt: string
  updatedAt: string
}

export type AssetListQuery = {
  search?: string
  category?: AssetCategory
  status?: AssetStatus
  condition?: AssetCondition
  employeeId?: string
  page?: number
  limit?: number
}

export type AssetList = {
  items: InventoryAsset[]
  summary: {
    total: number
    available: number
    assigned: number
    maintenance: number
    retired: number
  }
  scoped: boolean
  page: number
  limit: number
  total: number
  totalPages: number
}

export type AssetHistory = {
  asset: InventoryAsset
  items: AssetAssignment[]
}

export type AssetWriteInput = {
  name: string
  assetCode?: string
  category: AssetCategory
  serialNumber?: string
  purchaseDate?: string
  condition?: AssetCondition
  status?: Exclude<AssetStatus, "assigned">
}

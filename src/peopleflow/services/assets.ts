import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type {
  AssetHistory,
  AssetList,
  AssetListQuery,
  AssetWriteInput,
  InventoryAsset,
} from "@hr/types/assets"

export const assetKeys = {
  all: ["assets"] as const,
  list: (query: AssetListQuery) => ["assets", "list", query] as const,
  detail: (id: string) => ["assets", id] as const,
  history: (id: string) => ["assets", id, "history"] as const,
}

export async function listAssets(query: AssetListQuery = {}) {
  return apiClient<AssetList>(`/assets${toQueryString(query)}`)
}

export async function getAsset(id: string) {
  return apiClient<InventoryAsset>(`/assets/${id}`)
}

export async function createAsset(body: AssetWriteInput) {
  return apiClient<InventoryAsset>("/assets", { method: "POST", body })
}

export async function updateAsset(id: string, body: Partial<AssetWriteInput>) {
  return apiClient<InventoryAsset>(`/assets/${id}`, { method: "PATCH", body })
}

export async function deleteAsset(id: string) {
  return apiClient<void>(`/assets/${id}`, { method: "DELETE" })
}

export async function assignAsset(
  id: string,
  body: { employeeId: string; assignedDate?: string; notes?: string }
) {
  return apiClient<InventoryAsset>(`/assets/${id}/assign`, { method: "POST", body })
}

export async function returnAsset(
  id: string,
  body: {
    returnedDate?: string
    notes?: string
    condition?: string
    nextStatus?: "available" | "maintenance"
  } = {}
) {
  return apiClient<InventoryAsset>(`/assets/${id}/return`, { method: "POST", body })
}

export async function getAssetHistory(id: string) {
  return apiClient<AssetHistory>(`/assets/${id}/history`)
}

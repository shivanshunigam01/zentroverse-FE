import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type {
  DocumentFileAccess,
  DocumentList,
  DocumentListQuery,
  EmployeeDocument,
} from "@hr/types/documents"

export const documentKeys = {
  all: ["documents"] as const,
  list: (query: DocumentListQuery) => ["documents", "list", query] as const,
  detail: (id: string) => ["documents", id] as const,
}

export async function listDocuments(query: DocumentListQuery = {}) {
  return apiClient<DocumentList>(`/documents${toQueryString(query)}`)
}

export async function getDocument(id: string) {
  return apiClient<EmployeeDocument>(`/documents/${id}`)
}

export async function getDocumentFile(id: string) {
  return apiClient<DocumentFileAccess>(`/documents/${id}/file`)
}

export async function uploadDocument(formData: FormData) {
  return apiClient<EmployeeDocument>("/documents", {
    method: "POST",
    body: formData,
  })
}

export async function updateDocument(
  id: string,
  body: { name?: string; type?: string; expiryDate?: string | null }
) {
  return apiClient<EmployeeDocument>(`/documents/${id}`, { method: "PATCH", body })
}

export async function deleteDocument(id: string) {
  return apiClient<void>(`/documents/${id}`, { method: "DELETE" })
}

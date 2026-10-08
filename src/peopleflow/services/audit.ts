import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type { Paginated } from "@hr/types/organization"
import type { AuditLog, AuditListQuery } from "@hr/types/audit"

export const auditKeys = {
  all: ["audit-logs"] as const,
  list: (query: AuditListQuery) => ["audit-logs", query] as const,
  detail: (id: string) => ["audit-log", id] as const,
}

export async function listAuditLogs(query: AuditListQuery = {}) {
  return apiClient<Paginated<AuditLog>>(`/audit-logs${toQueryString(query)}`)
}

export async function getAuditLog(id: string) {
  const data = await apiClient<{ auditLog: AuditLog }>(`/audit-logs/${id}`)
  return data.auditLog
}

import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type { ReportPayload, ReportQuery, ReportType } from "@hr/types/reports"

export const reportKeys = {
  all: ["reports"] as const,
  report: (type: ReportType, query: ReportQuery) => ["reports", type, query] as const,
}

export async function getReport(type: ReportType, query: ReportQuery = {}) {
  return apiClient<ReportPayload>(`/reports/${type}${toQueryString(query)}`)
}

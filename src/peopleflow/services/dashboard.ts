import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type { DashboardSummary } from "@hr/types/dashboard"
import type {
  RecruitmentDashboard,
  RecruitmentDashboardQuery,
} from "@hr/types/recruitment-dashboard"

export const dashboardKeys = {
  summary: ["dashboard"] as const,
  recruitment: (query: RecruitmentDashboardQuery) => ["recruitment-dashboard", query] as const,
}

export async function getDashboard() {
  return apiClient<DashboardSummary>("/dashboard")
}

export async function getRecruitmentDashboard(query: RecruitmentDashboardQuery = {}) {
  return apiClient<RecruitmentDashboard>(`/dashboard/recruitment${toQueryString(query)}`)
}

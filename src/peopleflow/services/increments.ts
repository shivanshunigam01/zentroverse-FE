import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type { ApplyIncrementsPayload, IncrementWorksheet } from "@hr/types/increment"

export const incrementKeys = {
  all: ["increments"] as const,
  worksheet: (reviewPeriod: string) => ["increments", "worksheet", reviewPeriod] as const,
}

export async function getIncrementWorksheet(reviewPeriod: string) {
  return apiClient<IncrementWorksheet>(
    `/payroll/increments/worksheet${toQueryString({ reviewPeriod })}`
  )
}

export async function applyPerformanceIncrements(body: ApplyIncrementsPayload) {
  return apiClient<{ message: string; appliedCount: number }>("/payroll/increments/apply", {
    method: "POST",
    body,
  })
}

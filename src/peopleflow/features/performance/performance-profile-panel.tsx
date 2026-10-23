"use client"

import { PerformancePageView } from "@hr/features/performance/performance-view"

export function PerformanceProfilePanel({ employeeId }: { employeeId: string }) {
  return <PerformancePageView employeeId={employeeId} />
}

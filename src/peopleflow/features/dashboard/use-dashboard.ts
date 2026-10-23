"use client"

import { useQuery } from "@tanstack/react-query"

import { dashboardKeys, getDashboard } from "@hr/services/dashboard"

export function useDashboard() {
  return useQuery({
    queryKey: dashboardKeys.summary,
    queryFn: getDashboard,
    staleTime: 30_000,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  })
}

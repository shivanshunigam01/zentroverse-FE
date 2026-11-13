"use client"

import type { ReactNode } from "react"
import { useEffect } from "react"

import { Sidebar } from "@hr/components/layout/sidebar"
import { Topbar } from "@hr/components/layout/topbar"
import { PageFade } from "@hr/components/shared/page-fade"
import { useMediaQuery } from "@hr/hooks/use-media-query"
import { useUIStore } from "@hr/store/ui-store"

export function AppShell({ children }: { children: ReactNode }) {
  const isLaptop = useMediaQuery("(min-width: 1024px) and (max-width: 1279px)")
  const isWideDesktop = useMediaQuery("(min-width: 1280px)")
  const setSidebarCollapsed = useUIStore((state) => state.setSidebarCollapsed)

  useEffect(() => {
    if (isLaptop) {
      setSidebarCollapsed(true)
    }
    if (isWideDesktop) {
      setSidebarCollapsed(false)
    }
  }, [isLaptop, isWideDesktop, setSidebarCollapsed])

  return (
    <div className="flex h-svh overflow-hidden bg-background">
      <Sidebar />
      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar />
        <main id="main-content" tabIndex={-1} className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain outline-none">
          <PageFade>{children}</PageFade>
        </main>
      </div>
    </div>
  )
}

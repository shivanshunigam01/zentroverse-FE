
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

  useEffect(() => {
    const html = document.documentElement
    const body = document.body
    const previousHtmlOverflow = html.style.overflow
    const previousBodyOverflow = body.style.overflow
    html.style.overflow = "hidden"
    body.style.overflow = "hidden"
    return () => {
      html.style.overflow = previousHtmlOverflow
      body.style.overflow = previousBodyOverflow
    }
  }, [])

  return (
    <div className="flex h-svh max-h-svh overflow-hidden bg-background">
      <Sidebar />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar />
        <main id="main-content" tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto outline-none">
          <PageFade>{children}</PageFade>
        </main>
      </div>
    </div>
  )
}

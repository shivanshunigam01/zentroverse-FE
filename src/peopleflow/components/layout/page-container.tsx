import type { ReactNode } from "react"

import { PageBreadcrumb } from "@hr/components/layout/page-breadcrumb"
import { cn } from "@hr/lib/utils"

type PageContainerProps = {
  children: ReactNode
  className?: string
  width?: "default" | "narrow" | "wide" | "full"
  breadcrumbs?: boolean
}

const widths = {
  narrow: "max-w-3xl",
  default: "max-w-6xl",
  wide: "max-w-7xl",
  full: "max-w-none",
}

export function PageContainer({
  children,
  className,
  width = "default",
  breadcrumbs = true,
}: PageContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8",
        widths[width],
        className
      )}
    >
      {breadcrumbs ? <PageBreadcrumb className="mb-5 sm:mb-6" /> : null}
      {children}
    </div>
  )
}

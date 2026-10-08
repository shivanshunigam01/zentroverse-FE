import { Skeleton } from "@hr/components/ui/skeleton"
import { cn } from "@hr/lib/utils"

function PanelSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-lg bg-card p-5 shadow-[var(--shadow-card)] ring-1 ring-border",
        className
      )}
    >
      <Skeleton className="mb-4 h-4 w-32" />
      <Skeleton className="h-3 w-48" />
      <Skeleton className="mt-6 h-40 w-full rounded-lg" />
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-live="polite">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <Skeleton className="h-8 w-64 sm:h-9 sm:w-80" />
          <Skeleton className="h-4 w-72 max-w-full sm:w-[28rem]" />
        </div>
        <Skeleton className="h-5 w-44" />
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        <div className="rounded-lg bg-card p-5 shadow-[var(--shadow-card)] ring-1 ring-border xl:col-span-7">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-4 h-14 w-36" />
          <Skeleton className="mt-3 h-4 w-64 max-w-full" />
          <div className="mt-8 flex gap-2">
            <Skeleton className="size-10 rounded-full" />
            <Skeleton className="size-10 rounded-full" />
            <Skeleton className="size-10 rounded-full" />
          </div>
          <Skeleton className="mt-8 h-16 w-full" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:col-span-5 xl:grid-cols-1">
          <div className="rounded-lg bg-card p-5 shadow-[var(--shadow-card)] ring-1 ring-border sm:col-span-2 xl:col-span-1">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-3 h-9 w-20" />
            <Skeleton className="mt-2 h-4 w-36" />
          </div>
          <div className="rounded-lg bg-card p-5 shadow-[var(--shadow-card)] ring-1 ring-border">
            <Skeleton className="h-3 w-20" />
            <div className="mt-4 space-y-3">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          </div>
          <div className="rounded-lg bg-card p-5 shadow-[var(--shadow-card)] ring-1 ring-border">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="mt-4 h-16 w-full" />
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <PanelSkeleton className="lg:col-span-7" />
        <PanelSkeleton className="lg:col-span-5" />
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <PanelSkeleton className="lg:col-span-4" />
        <PanelSkeleton className="lg:col-span-4" />
        <div className="grid gap-4 lg:col-span-4">
          <PanelSkeleton />
          <PanelSkeleton />
        </div>
      </div>
      <span className="sr-only">Loading dashboard</span>
    </div>
  )
}

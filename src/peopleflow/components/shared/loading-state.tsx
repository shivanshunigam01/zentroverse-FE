import { Spinner } from "@hr/components/ui/spinner"
import { Skeleton } from "@hr/components/ui/skeleton"
import { cn } from "@hr/lib/utils"

type LoadingStateProps = {
  label?: string
  description?: string
  className?: string
}

export function LoadingState({
  label = "Loading",
  description,
  className,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed bg-card px-6 py-12 text-center",
        className
      )}
      aria-busy="true"
    >
      <Spinner className="size-5 text-coral" />
      <p className="font-heading text-sm font-medium">{label}</p>
      {description ? (
        <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      ) : null}
    </div>
  )
}

type LoadingSkeletonProps = {
  rows?: number
  className?: string
}

export function LoadingSkeleton({ rows = 4, className }: LoadingSkeletonProps) {
  return (
    <div className={cn("space-y-3", className)} aria-hidden>
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} className="h-10 w-full rounded-lg" />
      ))}
    </div>
  )
}

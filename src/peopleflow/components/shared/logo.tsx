import { cn } from "@hr/lib/utils"

type LogoProps = {
  className?: string
  markClassName?: string
  collapsed?: boolean
}

export function Logo({ className, markClassName, collapsed = false }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-[var(--shadow-xs)]",
          markClassName
        )}
        aria-hidden
      >
        <svg viewBox="0 0 20 20" className="size-4" fill="none">
          <path
            d="M4 14.5c2.2-3.8 4.1-6.8 6.8-6.8 1.7 0 2.6 1.1 3.2 2.6"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M11.2 6.2c1.8 1.4 3.4 3.6 4.8 8.3"
            stroke="#FF6B5E"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {!collapsed ? (
        <span className="font-heading text-[15px] font-semibold tracking-tight text-foreground">
          PeopleFlow
        </span>
      ) : null}
    </div>
  )
}

import { cn } from "@hr/lib/utils"
import zentroverseLogo from "@/assets/zentroverse-logo.jpg"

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
          "flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/80 bg-white shadow-[var(--shadow-xs)]",
          markClassName
        )}
        aria-hidden
      >
        <img src={zentroverseLogo} alt="" className="size-full object-contain" />
      </span>
      {!collapsed ? (
        <span className="font-heading text-[15px] font-semibold tracking-tight text-foreground">
          PeopleFlow
        </span>
      ) : null}
    </div>
  )
}

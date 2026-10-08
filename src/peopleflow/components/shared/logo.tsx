import logo from "@/assets/zentroverse-logo.jpg"

import { cn } from "@hr/lib/utils"

type LogoProps = {
  className?: string
  markClassName?: string
  collapsed?: boolean
}

export function Logo({ className, markClassName, collapsed = false }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <img
        src={logo}
        alt=""
        className={cn("size-8 shrink-0 rounded-lg object-cover", markClassName)}
      />
      {!collapsed ? (
        <span className="brand-wordmark font-heading text-[0.68rem] tracking-[0.16em] text-foreground">
          Zentroverse
        </span>
      ) : null}
    </div>
  )
}

"use client"

import { forwardRef, type ComponentProps } from "react"

import { cn } from "@hr/lib/utils"

export const NativeSelect = forwardRef<HTMLSelectElement, ComponentProps<"select">>(
  function NativeSelect({ className, ...props }, ref) {
    return (
      <select
        ref={ref}
        className={cn(
          "h-9 min-w-40 rounded-lg border border-input bg-card px-3 text-sm outline-none transition-colors hover:border-foreground/20 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-input/30",
          className
        )}
        {...props}
      />
    )
  }
)

NativeSelect.displayName = "NativeSelect"

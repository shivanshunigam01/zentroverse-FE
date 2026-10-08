import type { ReactNode } from "react"

import { cn } from "@hr/lib/utils"

type HeadingProps = {
  as?: "h1" | "h2" | "h3" | "h4"
  size?: "display" | "h1" | "h2" | "h3" | "h4"
  className?: string
  children: ReactNode
}

const headingSizes = {
  display: "text-3xl font-semibold tracking-tight sm:text-4xl",
  h1: "text-2xl font-semibold tracking-tight sm:text-3xl",
  h2: "text-xl font-semibold tracking-tight sm:text-2xl",
  h3: "text-lg font-semibold tracking-tight",
  h4: "text-base font-semibold tracking-tight",
} as const

export function Heading({
  as,
  size = "h2",
  className,
  children,
}: HeadingProps) {
  const Comp = as ?? (size === "display" ? "h1" : size)

  return (
    <Comp className={cn("font-heading text-balance", headingSizes[size], className)}>
      {children}
    </Comp>
  )
}

type TextProps = {
  as?: "p" | "span" | "div"
  size?: "body" | "small"
  tone?: "default" | "muted"
  className?: string
  children: ReactNode
}

export function Text({
  as: Comp = "p",
  size = "body",
  tone = "default",
  className,
  children,
}: TextProps) {
  return (
    <Comp
      className={cn(
        size === "small" ? "text-[13px] leading-5" : "text-sm leading-6 sm:text-[15px]",
        tone === "muted" ? "text-muted-foreground" : "text-foreground",
        className
      )}
    >
      {children}
    </Comp>
  )
}

export function NumberValue({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <span className={cn("font-number text-2xl font-semibold", className)}>
      {children}
    </span>
  )
}

import * as React from "react"

import { cn } from "@hr/lib/utils"

function defaultPlaceholder(type?: string) {
  if (
    type === "file" ||
    type === "hidden" ||
    type === "checkbox" ||
    type === "radio" ||
    type === "submit" ||
    type === "button" ||
    type === "date" ||
    type === "time" ||
    type === "datetime-local" ||
    type === "color" ||
    type === "range"
  ) {
    return undefined
  }
  if (type === "email") return "name@company.com"
  if (type === "password") return "Enter password"
  if (type === "number") return "0"
  if (type === "url") return "https://"
  if (type === "tel") return "+91 98765 43210"
  if (type === "search") return "Search"
  return "Enter a value"
}

/** Native input so react-hook-form `register()` works (Base UI Input uses controlled Field.Control). */
const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(function Input(
  { className, type, placeholder, ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      type={type}
      data-slot="input"
      placeholder={placeholder ?? defaultPlaceholder(type)}
      className={cn(
        "h-9 w-full min-w-0 rounded-lg border border-input bg-background px-3 py-1 text-base shadow-sm transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground hover:border-foreground/30 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/30 md:text-sm dark:bg-input/30 dark:hover:border-foreground/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className,
      )}
      {...props}
    />
  )
})

export { Input }

"use client"

import { Monitor, Moon, Sun } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useTheme } from "next-themes"

import { Button } from "@hr/components/ui/button"
import { useMounted } from "@hr/hooks/use-mounted"

export function ThemeToggle() {
  const mounted = useMounted()
  const { setTheme, theme } = useTheme()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("pointerdown", closeOnOutsidePointer)
    document.addEventListener("keydown", closeOnEscape)
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer)
      document.removeEventListener("keydown", closeOnEscape)
    }
  }, [open])

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" aria-label="Toggle theme" disabled>
        <Sun className="size-4" />
      </Button>
    )
  }

  return (
    <div ref={rootRef} className="relative">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Toggle theme"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {theme === "dark" ? (
          <Moon className="size-4" />
        ) : theme === "light" ? (
          <Sun className="size-4" />
        ) : (
          <Monitor className="size-4" />
        )}
      </Button>
      {open ? <div role="menu" aria-label="Theme options" className="absolute right-0 top-full z-[100] mt-2 min-w-36 rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-xl ring-1 ring-foreground/10">
        <button type="button" role="menuitemradio" aria-checked={theme === "light"} className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-accent hover:text-accent-foreground" onClick={() => { setTheme("light"); setOpen(false) }}>
          <Sun />
          Light
        </button>
        <button type="button" role="menuitemradio" aria-checked={theme === "dark"} className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-accent hover:text-accent-foreground" onClick={() => { setTheme("dark"); setOpen(false) }}>
          <Moon />
          Dark
        </button>
        <button type="button" role="menuitemradio" aria-checked={theme === "system"} className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-accent hover:text-accent-foreground" onClick={() => { setTheme("system"); setOpen(false) }}>
          <Monitor />
          System
        </button>
      </div> : null}
    </div>
  )
}

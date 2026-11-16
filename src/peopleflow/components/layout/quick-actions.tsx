"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { Plus, Search } from "lucide-react"

import { Button } from "@hr/components/ui/button"
import { Input } from "@hr/components/ui/input"
import { quickActions, type QuickAction } from "@hr/constants/quick-actions"
import { useAccess } from "@hr/hooks/use-access"
import type { Permission } from "@hr/constants/permissions"
import type { UserRole } from "@hr/types/auth"

function isVisible(
  action: QuickAction,
  role: UserRole | null,
  can: (permission: Permission) => boolean
) {
  if (action.roles?.length && (!role || !action.roles.includes(role))) {
    return false
  }
  if (action.permission && !can(action.permission)) {
    return false
  }
  return true
}

export function QuickActions() {
  const { can, role } = useAccess()
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  const actions = useMemo(() => {
    const visible = quickActions.filter((action) => isVisible(action, role, can))
    const value = query.trim().toLowerCase()
    if (!value) {
      return visible
    }
    return visible.filter((action) =>
      `${action.label} ${action.description}`.toLowerCase().includes(value)
    )
  }, [can, query, role])

  const showSearch = quickActions.filter((action) => isVisible(action, role, can)).length > 6

  useEffect(() => {
    if (!open) return
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
        setOpen(false)
        setQuery("")
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false)
        setQuery("")
      }
    }
    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open])

  if (quickActions.filter((action) => isVisible(action, role, can)).length === 0) {
    return null
  }

  return (
    <div ref={rootRef} className="relative">
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="gap-1.5"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Quick Actions"
        onClick={() => setOpen((value) => !value)}
      >
        <Plus className="size-4" />
        <span className="hidden sm:inline">Quick Actions</span>
      </Button>
      {open ? (
        <div role="menu" aria-label="Quick Actions" className="absolute right-0 top-full z-[100] mt-2 max-h-[min(70vh,32rem)] w-[min(22rem,calc(100vw-1rem))] overflow-y-auto rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-xl ring-1 ring-foreground/10">
          <div className="px-2 pt-1 text-sm font-medium text-foreground">Quick Actions</div>
          {showSearch ? (
            <div className="px-1 pb-2 pt-2">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search actions"
                  className="h-8 pl-8"
                  aria-label="Search quick actions"
                />
              </div>
            </div>
          ) : null}
        <div className="my-1 h-px bg-border" />
        <div className="space-y-0.5">
          {actions.length === 0 ? (
            <p className="px-2 py-6 text-center text-sm text-muted-foreground">No matching actions.</p>
          ) : (
            actions.map((action) => {
              const Icon = action.icon
              const content = (
                <>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-4" />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span>{action.label}</span>
                    <span className="text-xs font-normal text-muted-foreground">
                      {action.description}
                    </span>
                  </span>
                </>
              )

              if (action.external) {
                return (
                  <a key={action.id} role="menuitem" href={action.href} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className="flex items-start gap-2.5 rounded-md px-2 py-2 text-sm hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:outline-none">
                    {content}
                  </a>
                )
              }

              return (
                <Link key={action.id} role="menuitem" href={action.href} onClick={() => setOpen(false)} className="flex items-start gap-2.5 rounded-md px-2 py-2 text-sm hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:outline-none">
                  {content}
                </Link>
              )
            })
          )}
        </div>
        </div>
      ) : null}
    </div>
  )
}

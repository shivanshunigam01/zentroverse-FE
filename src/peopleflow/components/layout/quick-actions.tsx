"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Plus, Search } from "lucide-react"

import { Button } from "@hr/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@hr/components/ui/dropdown-menu"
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

  if (quickActions.filter((action) => isVisible(action, role, can)).length === 0) {
    return null
  }

  return (
    <DropdownMenu
      onOpenChange={(open) => {
        if (!open) {
          setQuery("")
        }
      }}
    >
      <DropdownMenuTrigger
        render={<Button variant="outline" size="sm" className="gap-1.5" />}
      >
        <Plus className="size-4" />
        <span className="hidden sm:inline">Quick Actions</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[min(22rem,calc(100vw-2rem))] p-2">
        <DropdownMenuGroup>
          <div className="px-2 pt-1 text-sm font-medium text-foreground">Quick Actions</div>
          {showSearch ? (
            <div className="px-1 pb-2">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search actions"
                  className="h-8 pl-8"
                  aria-label="Search quick actions"
                  onKeyDown={(event) => event.stopPropagation()}
                />
              </div>
            </div>
          ) : null}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup className="max-h-80 overflow-y-auto">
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
                  <DropdownMenuItem
                    key={action.id}
                    nativeButton={false}
                    className="items-start gap-2.5 py-2"
                    render={
                      <a href={action.href} target="_blank" rel="noopener noreferrer" />
                    }
                  >
                    {content}
                  </DropdownMenuItem>
                )
              }

              return (
                <DropdownMenuItem
                  key={action.id}
                  nativeButton={false}
                  className="items-start gap-2.5 py-2"
                  render={<Link href={action.href} />}
                >
                  {content}
                </DropdownMenuItem>
              )
            })
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

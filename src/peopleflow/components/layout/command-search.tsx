"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ArrowUpRight, Search } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@hr/components/ui/dialog"
import { Input } from "@hr/components/ui/input"
import { Kbd } from "@hr/components/ui/kbd"
import { searchIndex } from "@hr/constants/search"
import { useAccess } from "@hr/hooks/use-access"
import { canAccessPath } from "@hr/lib/access"
import { useUIStore } from "@hr/store/ui-store"
import { cn } from "@hr/lib/utils"

const kindLabel = {
  page: "Page",
  person: "Person",
  action: "Action",
} as const

export function CommandSearch() {
  const searchOpen = useUIStore((state) => state.searchOpen)
  const setSearchOpen = useUIStore((state) => state.setSearchOpen)
  const [query, setQuery] = useState("")
  const { user, canAny } = useAccess()
  const visibleIndex = useMemo(
    () =>
      searchIndex.filter((item) => {
        if (item.excludePermissions && canAny(item.excludePermissions)) return false
        return item.permissions ? canAny(item.permissions) : canAccessPath(user, item.href)
      }),
    [canAny, user]
  )

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) {
        return
      }

      const target = event.target as HTMLElement | null
      if (target?.closest("input, textarea, select, [contenteditable='true']")) {
        return
      }

      event.preventDefault()
      setSearchOpen(true)
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [setSearchOpen])

  const results = useMemo(() => {
    const value = query.trim().toLowerCase()
    if (!value) {
      return visibleIndex.slice(0, 8)
    }

    return visibleIndex
      .filter((item) =>
        `${item.title} ${item.subtitle} ${item.kind}`.toLowerCase().includes(value)
      )
      .slice(0, 10)
  }, [query, visibleIndex])

  return (
    <Dialog
      open={searchOpen}
      onOpenChange={(open) => {
        setSearchOpen(open)
        if (!open) {
          setQuery("")
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        size="md"
        className="gap-0 p-0 sm:max-w-lg"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>Search PeopleFlow</DialogTitle>
          <DialogDescription>
            Find pages, people, and quick actions.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-2 border-b px-3">
          <Search className="size-4 text-muted-foreground" />
          <Input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search people, pages, or actions"
            className="h-12 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 dark:bg-transparent"
            aria-label="Search PeopleFlow"
          />
          <Kbd>/</Kbd>
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">
              No matches for “{query}”.
            </p>
          ) : (
            <ul className="space-y-0.5">
              {results.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={() => setSearchOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                      "hover:bg-muted/70"
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{item.title}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {kindLabel[item.kind]} · {item.subtitle}
                      </span>
                    </span>
                    <ArrowUpRight className="size-3.5 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function SearchTrigger({ compact = false }: { compact?: boolean }) {
  const setSearchOpen = useUIStore((state) => state.setSearchOpen)

  if (compact) {
    return (
      <button
        type="button"
        onClick={() => setSearchOpen(true)}
        aria-label="Search"
        className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
      >
        <Search className="size-4" />
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={() => setSearchOpen(true)}
      className="relative hidden h-9 min-w-0 flex-1 items-center rounded-lg border border-input bg-card px-3 text-left text-sm text-muted-foreground transition-colors hover:border-foreground/20 lg:flex lg:max-w-sm"
    >
      <Search className="mr-2 size-3.5" />
      <span className="truncate">Search people, pages, actions</span>
      <Kbd className="absolute top-1/2 right-2 -translate-y-1/2">/</Kbd>
    </button>
  )
}

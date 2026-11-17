"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { ChevronDown, PanelLeftClose, PanelLeftOpen } from "lucide-react"

import { Logo } from "@hr/components/shared/logo"
import { UserAvatar } from "@hr/components/layout/user-avatar"
import { UserMenu } from "@hr/components/layout/user-menu"
import { Button } from "@hr/components/ui/button"
import { ScrollArea } from "@hr/components/ui/scroll-area"
import { Separator } from "@hr/components/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@hr/components/ui/tooltip"
import { navigation } from "@hr/constants/navigation"
import { paths } from "@hr/constants/paths"
import { formatRole } from "@hr/constants/roles"
import { useAccess } from "@hr/hooks/use-access"
import { isActivePath } from "@hr/lib/navigation"
import { cn } from "@hr/lib/utils"
import { useAuthStore } from "@hr/store/auth-store"
import { useUIStore } from "@hr/store/ui-store"
import type { NavItem, NavSection } from "@hr/types/navigation"

type SidebarNavProps = {
  collapsed?: boolean
  onNavigate?: () => void
}

function filterItem(item: NavItem, canAny: (permissions: NavItem["permissions"]) => boolean) {
  if (item.excludePermissions && canAny(item.excludePermissions)) return false
  return !item.permissions || canAny(item.permissions)
}

function filterSections(sections: NavSection[], canAny: (permissions: NavItem["permissions"] | undefined) => boolean) {
  return sections
    .map((section) => {
      const items = (section.items ?? []).filter((item) => filterItem(item, canAny))
      const groups = (section.groups ?? [])
        .map((group) => ({
          ...group,
          items: group.items.filter((item) => filterItem(item, canAny)),
        }))
        .filter((group) => group.items.length > 0)

      return { ...section, items, groups }
    })
    .filter((section) => (section.items?.length ?? 0) > 0 || (section.groups?.length ?? 0) > 0)
}

function NavLink({
  item,
  active,
  collapsed,
  onNavigate,
}: {
  item: NavItem
  active: boolean
  collapsed: boolean
  onNavigate?: () => void
}) {
  const Icon = item.icon
  const className = cn(
    "group relative flex items-center gap-2 rounded-md py-1 text-[13px] transition-[color,transform] duration-200 ease-out",
    collapsed ? "justify-center px-0" : "px-2",
    active ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground"
  )
  const content = (
    <>
      <span
        aria-hidden
        className={cn(
          "absolute top-1/2 left-0 h-3.5 w-0.5 -translate-y-1/2 rounded-full bg-coral transition-all duration-200",
          active ? "opacity-100" : "opacity-0 group-hover:opacity-40"
        )}
      />
      <span
        className={cn(
          "flex size-7 shrink-0 items-center justify-center transition-colors duration-200",
          active ? "text-coral" : "text-current"
        )}
      >
        <Icon className="size-3.5" />
      </span>
      <span className={cn("min-w-0 truncate transition-opacity duration-200", collapsed && "sr-only")}>
        {item.title}
      </span>
    </>
  )

  if (!collapsed) {
    return (
      <Link
        href={item.href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={className}
      >
        {content}
      </Link>
    )
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={className}
          />
        }
      >
        {content}
      </TooltipTrigger>
      <TooltipContent side="right">{item.title}</TooltipContent>
    </Tooltip>
  )
}

function allSectionItems(section: NavSection) {
  return [...(section.items ?? []), ...(section.groups ?? []).flatMap((group) => group.items)]
}

function NavSubmenu({
  title,
  items,
  pathname,
  onNavigate,
}: {
  title: string
  items: NavItem[]
  pathname: string
  onNavigate?: () => void
}) {
  const hasActiveChild = items.some((item) => isActivePath(pathname, item.href))
  const [open, setOpen] = useState(hasActiveChild)

  useEffect(() => {
    if (hasActiveChild) setOpen(true)
  }, [hasActiveChild])

  if (!title) {
    return items.map((item) => (
      <NavLink key={item.href} item={item} active={isActivePath(pathname, item.href)} collapsed={false} onNavigate={onNavigate} />
    ))
  }

  return (
    <div>
      <button type="button" className="flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-xs text-muted-foreground hover:text-foreground" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
        <span className="min-w-0 flex-1 truncate">{title}</span>
        <ChevronDown className={cn("size-3 shrink-0 transition-transform", open && "rotate-180")} />
      </button>
      {open ? <div className="ml-2 space-y-0.5 border-l border-border/60 pl-2">{items.map((item) => <NavLink key={item.href} item={item} active={isActivePath(pathname, item.href)} collapsed={false} onNavigate={onNavigate} />)}</div> : null}
    </div>
  )
}

function NavCollapsibleSection({
  section,
  collapsed,
  pathname,
  onNavigate,
}: {
  section: NavSection
  collapsed: boolean
  pathname: string
  onNavigate?: () => void
}) {
  const groups = section.groups ?? []
  const items = allSectionItems(section)
  const hasActiveChild = items.some((item) => isActivePath(pathname, item.href))
  const [open, setOpen] = useState(hasActiveChild)
  const Icon = section.icon

  useEffect(() => {
    if (hasActiveChild) setOpen(true)
  }, [hasActiveChild])

  if (collapsed) {
    const hub = items[0]
    if (!hub || !Icon) return null
    return (
      <NavLink
        item={{ ...hub, title: section.title, icon: Icon }}
        active={hasActiveChild}
        collapsed={collapsed}
        onNavigate={onNavigate}
      />
    )
  }

  return (
    <div className="space-y-0.5">
      <button
        type="button"
        className={cn(
          "group relative flex w-full items-center gap-2 rounded-md py-1 pr-1 pl-2 text-[13px] transition-colors",
          hasActiveChild
            ? "font-medium text-foreground"
            : "text-muted-foreground hover:text-foreground"
        )}
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
      >
        {Icon ? (
          <span
            className={cn(
              "flex size-7 shrink-0 items-center justify-center",
              hasActiveChild ? "text-coral" : "text-current"
            )}
          >
            <Icon className="size-3.5" />
          </span>
        ) : null}
        <span className="min-w-0 flex-1 truncate text-left">{section.title}</span>
        <ChevronDown  
          className={cn("size-3.5 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")}
        />
      </button>
      {open ? (
        <div className="space-y-1 border-l border-border/60 pl-2 ml-3.5">
          {groups.map((group) => <NavSubmenu key={group.title || group.items[0]?.href} title={group.title} items={group.items} pathname={pathname} onNavigate={onNavigate} />)}
        </div>
      ) : null}
    </div>
  )
}

export function SidebarNav({ collapsed = false, onNavigate }: SidebarNavProps) {
  const pathname = usePathname()
  const { canAny } = useAccess()
  const sections = useMemo(() => filterSections(navigation, canAny as (permissions: NavItem["permissions"]) => boolean), [canAny])

  return (
    <nav className="flex flex-1 flex-col gap-2 px-2 py-3">
      {sections.map((section) => {
        if (section.collapsible && section.groups?.length) {
          return (
            <NavCollapsibleSection
              key={section.title}
              section={section}
              collapsed={collapsed}
              pathname={pathname}
              onNavigate={onNavigate}
            />
          )
        }

        return (
          <div key={section.title} className="space-y-0.5">
            <p
              className={cn(
                "px-2 pb-0.5 text-[9px] font-medium tracking-[0.14em] text-muted-foreground uppercase transition-opacity duration-200",
                collapsed && "sr-only"
              )}
            >
              {section.title}
            </p>
            {section.items?.map((item) => (
              <NavLink
                key={item.href}
                item={item}
                active={isActivePath(pathname, item.href)}
                collapsed={collapsed}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        )
      })}
    </nav>
  )
}

function SidebarUser({ collapsed }: { collapsed: boolean }) {
  const user = useAuthStore((state) => state.user)

  return (
    <UserMenu align={collapsed ? "start" : "end"} side={collapsed ? "right" : "top"}>
      <span
        className={cn(
          "flex w-full items-center gap-2 rounded-lg p-1.5 text-left transition-colors hover:bg-muted/60",
          collapsed && "justify-center p-1"
        )}
      >
        <UserAvatar name={user?.name ?? ""} src={user?.profileImage} />
        <span className={cn("min-w-0 flex-1", collapsed && "sr-only")}>
          <span className="block truncate text-sm font-medium">{user?.name ?? "Account"}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {user ? formatRole(user.role) : ""}
          </span>
        </span>
      </span>
    </UserMenu>
  )
}

export function SidebarCollapseButton({ className }: { className?: string }) {
  const toggleSidebar = useUIStore((state) => state.toggleSidebar)
  const collapsed = useUIStore((state) => state.sidebarCollapsed)

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      className={className}
      onClick={toggleSidebar}
      aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
    >
      {collapsed ? (
        <PanelLeftOpen className="size-4" />
      ) : (
        <PanelLeftClose className="size-4" />
      )}
    </Button>
  )
}

export function Sidebar() {
  const collapsed = useUIStore((state) => state.sidebarCollapsed)

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-svh shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] lg:flex",
        collapsed ? "w-[68px]" : "w-56"
      )}
    >
      <div
        className={cn(
          "flex h-12 items-center gap-2 px-2.5",
          collapsed ? "justify-center px-2" : "justify-between pr-2"
        )}
      >
        <Link href={paths.dashboard} className="outline-none">
          <Logo collapsed={collapsed} />
        </Link>
        {!collapsed ? <SidebarCollapseButton /> : null}
      </div>
      {collapsed ? (
        <div className="flex justify-center pb-1">
          <SidebarCollapseButton />
        </div>
      ) : null}
      <Separator />
      <ScrollArea className="min-h-0 flex-1">
        <SidebarNav collapsed={collapsed} />
      </ScrollArea>
      <Separator />
      <div className={cn("p-1.5", collapsed && "px-1")}>
        <SidebarUser collapsed={collapsed} />
      </div>
    </aside>
  )
}

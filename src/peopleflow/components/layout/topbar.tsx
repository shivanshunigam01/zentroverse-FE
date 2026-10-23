"use client"

import { Menu } from "lucide-react"

import { Logo } from "@hr/components/shared/logo"
import { ThemeToggle } from "@hr/components/shared/theme-toggle"
import { CommandSearch, SearchTrigger } from "@hr/components/layout/command-search"
import { MobileNav } from "@hr/components/layout/mobile-nav"
import { NotificationsMenu } from "@hr/components/layout/notifications-menu"
import { QuickActions } from "@hr/components/layout/quick-actions"
import { UserAvatar } from "@hr/components/layout/user-avatar"
import { UserMenu } from "@hr/components/layout/user-menu"
import { Button } from "@hr/components/ui/button"
import { useAuthStore } from "@hr/store/auth-store"
import { useUIStore } from "@hr/store/ui-store"

export function Topbar() {
  const setMobileNavOpen = useUIStore((state) => state.setMobileNavOpen)
  const user = useAuthStore((state) => state.user)

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background px-3 sm:gap-3 sm:px-4 lg:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        aria-label="Open navigation"
        onClick={() => setMobileNavOpen(true)}
      >
        <Menu className="size-4" />
      </Button>
      <div className="hidden sm:block lg:hidden">
        <Logo collapsed />
      </div>
      <SearchTrigger />
      <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
        <SearchTrigger compact />
        <QuickActions />
        <NotificationsMenu />
        <ThemeToggle />
        <UserMenu>
          <span className="inline-flex size-9 items-center justify-center rounded-full transition-colors hover:bg-muted">
            <UserAvatar name={user?.name ?? ""} src={user?.profileImage} />
          </span>
        </UserMenu>
      </div>
      <MobileNav />
      <CommandSearch />
    </header>
  )
}

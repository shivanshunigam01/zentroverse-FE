"use client"

import Link from "next/link"

import { Logo } from "@hr/components/shared/logo"
import { SidebarNav } from "@hr/components/layout/sidebar"
import { UserAvatar } from "@hr/components/layout/user-avatar"
import { UserMenu } from "@hr/components/layout/user-menu"
import { ScrollArea } from "@hr/components/ui/scroll-area"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@hr/components/ui/sheet"
import { paths } from "@hr/constants/paths"
import { formatRole } from "@hr/constants/roles"
import { useAuthStore } from "@hr/store/auth-store"
import { useUIStore } from "@hr/store/ui-store"

export function MobileNav() {
  const mobileNavOpen = useUIStore((state) => state.mobileNavOpen)
  const setMobileNavOpen = useUIStore((state) => state.setMobileNavOpen)
  const user = useAuthStore((state) => state.user)

  return (
    <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
      <SheetContent side="left" className="w-[min(20rem,88vw)] gap-0 p-0">
        <SheetHeader className="h-14 justify-center border-b px-4">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <Link href={paths.dashboard} onClick={() => setMobileNavOpen(false)}>
            <Logo />
          </Link>
        </SheetHeader>
        <ScrollArea className="min-h-0 flex-1">
          <SidebarNav onNavigate={() => setMobileNavOpen(false)} />
        </ScrollArea>
        <div className="border-t p-3">
          <UserMenu align="start" side="top">
            <span className="flex w-full items-center gap-2.5 rounded-lg p-1.5 text-left hover:bg-muted/60">
              <UserAvatar name={user?.name ?? ""} src={user?.profileImage} />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">
                  {user?.name ?? "Account"}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {user ? formatRole(user.role) : ""}
                </span>
              </span>
            </span>
          </UserMenu>
        </div>
      </SheetContent>
    </Sheet>
  )
}

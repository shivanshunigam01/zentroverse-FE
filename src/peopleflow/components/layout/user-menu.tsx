"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { KeyRound, LogOut, Palette, Settings, UserRound } from "lucide-react"

import { paths } from "@hr/constants/paths"
import { PERMISSIONS } from "@hr/constants/permissions"
import { useAccess } from "@hr/hooks/use-access"
import { useSignOut } from "@hr/hooks/use-sign-out"
import { useAuthStore } from "@hr/store/auth-store"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@hr/components/ui/dropdown-menu"
import { cn } from "@hr/lib/utils"

type UserMenuProps = {
  children: ReactNode
  align?: "start" | "end"
  side?: "top" | "bottom" | "right"
  className?: string
}

export function UserMenu({
  children,
  align = "end",
  side = "bottom",
  className,
}: UserMenuProps) {
  const user = useAuthStore((state) => state.user)
  const { can } = useAccess()
  const signOut = useSignOut()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label="Account menu"
            className={cn(
              "w-full rounded-lg bg-transparent p-0 text-left outline-none",
              className
            )}
          />
        }
      >
        {children}
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} side={side} className="min-w-56">
        <DropdownMenuGroup>
          <div className="px-1.5 py-1 font-normal">
            <p className="font-heading text-sm font-medium text-foreground">
              {user?.name ?? "Account"}
            </p>
            <p className="text-xs font-normal text-muted-foreground">{user?.email ?? ""}</p>
          </div>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem nativeButton={false} render={<Link href={paths.profile} />}>
            <UserRound />
            My Profile
          </DropdownMenuItem>
          {can(PERMISSIONS.SETTINGS_MANAGE) ? (
            <DropdownMenuItem nativeButton={false} render={<Link href={paths.organization} />}>
              <Settings />
              Organization Settings
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem nativeButton={false} render={<Link href={paths.changePassword} />}>
            <KeyRound />
            Change Password
          </DropdownMenuItem>
          <DropdownMenuItem nativeButton={false} render={<Link href={`${paths.settings}#theme`} />}>
            <Palette />
            Theme Settings
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem variant="destructive" onClick={() => void signOut()}>
            <LogOut />
            Logout
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

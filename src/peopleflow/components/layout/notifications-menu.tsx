"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Bell } from "lucide-react"

import { Button } from "@hr/components/ui/button"
import { StatusBadge } from "@hr/components/shared/status-badge"
import { NOTIFICATION_TYPE_LABELS, notificationTypeTone } from "@hr/constants/notifications"
import { paths } from "@hr/constants/paths"
import {
  NOTIFICATION_TYPE_ICONS,
  notificationHref,
  relativeNotificationTime,
} from "@hr/features/notifications/helpers"
import { cn } from "@hr/lib/utils"
import { useAuthStore } from "@hr/store/auth-store"
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  notificationKeys,
} from "@hr/services/notifications"
import { getErrorMessage } from "@hr/services/http"
import type { AppNotification } from "@hr/types/notifications"

export function NotificationsMenu() {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const status = useAuthStore((state) => state.status)
  const enabled = status === "authenticated"

  const listQuery = useQuery({
    queryKey: notificationKeys.list({ page: 1, limit: 8 }),
    queryFn: () => listNotifications({ page: 1, limit: 8 }),
    enabled,
    staleTime: 15_000,
    refetchInterval: 30_000,
  })

  const items = listQuery.data?.items ?? []
  const unread = listQuery.data?.unreadCount ?? 0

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

  async function invalidate() {
    await queryClient.invalidateQueries({ queryKey: notificationKeys.all })
  }

  async function openItem(item: AppNotification) {
    if (!item.isRead) {
      try {
        await markNotificationRead(item.id)
        await invalidate()
      } catch {
        // Navigation still happens.
      }
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="relative"
        onClick={() => setOpen((value) => !value)}
      >
        <Bell className="size-4" />
        {unread > 0 ? (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-coral px-1 text-[10px] leading-none font-semibold text-white"
          >
            {unread > 99 ? "99+" : unread}
          </span>
        ) : null}
      </Button>
      {open ? (
      <div role="dialog" aria-label="Notifications" className="absolute right-0 top-full z-[100] mt-2 flex max-h-[min(75vh,36rem)] w-[min(20rem,calc(100vw-1rem))] flex-col overflow-hidden rounded-xl border border-border bg-popover text-sm text-popover-foreground shadow-xl ring-1 ring-foreground/10">
        <div className="flex items-start justify-between gap-2 border-b px-3 py-2.5">
          <div>
            <p className="font-heading text-sm font-medium">Notifications</p>
            <p className="text-xs text-muted-foreground">
              {unread > 0 ? `${unread} unread` : "You're up to date"}
            </p>
          </div>
          {unread > 0 ? (
            <Button
              size="sm"
              variant="ghost"
              className="h-7 px-2 text-xs"
              onClick={async () => {
                try {
                  await markAllNotificationsRead()
                  await invalidate()
                } catch {
                  // Keep the menu open.
                }
              }}
            >
              Mark all read
            </Button>
          ) : null}
        </div>
        {listQuery.isError ? (
          <p className="px-3 py-4 text-xs text-muted-foreground">
            {getErrorMessage(listQuery.error, "Unable to load notifications")}
          </p>
        ) : null}
        {listQuery.isSuccess && items.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-muted-foreground">No notifications yet.</p>
        ) : null}
        <ul className="min-h-0 flex-1 overflow-y-auto p-1.5">
          {items.map((item) => {
            const Icon = NOTIFICATION_TYPE_ICONS[item.type]
            return (
              <li key={item.id}>
                <Link
                  href={notificationHref(item.link)}
                  onClick={() => { setOpen(false); void openItem(item) }}
                  className={cn(
                    "flex gap-2.5 rounded-lg px-2.5 py-2.5 transition-colors hover:bg-muted/70"
                  )}
                >
                  <span
                    className={cn(
                      "mt-1.5 size-1.5 shrink-0 rounded-full",
                      item.isRead ? "bg-border" : "bg-coral"
                    )}
                  />
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                    <Icon className="size-3.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="line-clamp-1 text-sm font-medium">{item.title}</span>
                      <StatusBadge
                        label={NOTIFICATION_TYPE_LABELS[item.type]}
                        tone={notificationTypeTone(item.type)}
                      />
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-xs text-muted-foreground">
                      {item.message}
                    </span>
                    <span className="mt-1 block text-[11px] text-muted-foreground">
                      {relativeNotificationTime(item.createdAt)}
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
        <div className="border-t p-1.5">
          <Button
            nativeButton={false}
            render={<Link href={paths.notifications} onClick={() => setOpen(false)} />}
            variant="ghost"
            size="sm"
            className="w-full"
          >
            View all
          </Button>
        </div>
      </div>
      ) : null}
    </div>
  )
}

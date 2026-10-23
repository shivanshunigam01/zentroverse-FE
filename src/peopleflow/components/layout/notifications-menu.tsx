"use client"

import Link from "next/link"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Bell } from "lucide-react"

import { Button } from "@hr/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@hr/components/ui/popover"
import { StatusBadge } from "@hr/components/shared/status-badge"
import { NOTIFICATION_TYPE_LABELS, notificationTypeTone } from "@hr/constants/notifications"
import { paths } from "@hr/constants/paths"
import {
  NOTIFICATION_TYPE_ICONS,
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
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
            className="relative"
          />
        }
      >
        <Bell className="size-4" />
        {unread > 0 ? (
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-coral"
          />
        ) : null}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 gap-0 p-0">
        <PopoverHeader className="flex-row items-start justify-between gap-2 border-b px-3 py-2.5">
          <div>
            <PopoverTitle className="font-heading text-sm">Notifications</PopoverTitle>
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
        </PopoverHeader>
        {listQuery.isError ? (
          <p className="px-3 py-4 text-xs text-muted-foreground">
            {getErrorMessage(listQuery.error, "Unable to load notifications")}
          </p>
        ) : null}
        {listQuery.isSuccess && items.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-muted-foreground">No notifications yet.</p>
        ) : null}
        <ul className="max-h-80 overflow-y-auto p-1.5">
          {items.map((item) => {
            const Icon = NOTIFICATION_TYPE_ICONS[item.type]
            return (
              <li key={item.id}>
                <Link
                  href={item.link || paths.notifications}
                  onClick={() => void openItem(item)}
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
            render={<Link href={paths.notifications} />}
            variant="ghost"
            size="sm"
            className="w-full"
          >
            View all
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

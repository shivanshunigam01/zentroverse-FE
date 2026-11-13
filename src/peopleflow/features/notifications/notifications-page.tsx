"use client"

import { useState } from "react"
import Link from "next/link"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Bell, CheckCheck, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { EmptyState } from "@hr/components/shared/empty-state"
import { LoadingSkeleton } from "@hr/components/shared/loading-state"
import { StatusBadge } from "@hr/components/shared/status-badge"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent } from "@hr/components/ui/card"
import {
  NOTIFICATION_TYPE_LABELS,
  NOTIFICATION_TYPES,
  notificationTypeTone,
} from "@hr/constants/notifications"
import {
  NOTIFICATION_TYPE_ICONS,
  notificationHref,
  relativeNotificationTime,
} from "@hr/features/notifications/helpers"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { cn } from "@hr/lib/utils"
import { getErrorMessage } from "@hr/services/http"
import {
  deleteNotification,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  notificationKeys,
} from "@hr/services/notifications"
import type { NotificationType } from "@hr/types/notifications"

export function NotificationsPageView() {
  const queryClient = useQueryClient()
  const [type, setType] = useState<NotificationType | "all">("all")
  const [readFilter, setReadFilter] = useState<"all" | "unread" | "read">("all")
  const [page, setPage] = useState(1)
  const [workingId, setWorkingId] = useState<string | null>(null)

  const query = {
    type: type === "all" ? undefined : type,
    isRead: readFilter === "all" ? undefined : readFilter === "read",
    page,
    limit: 20,
  }

  const listQuery = useQuery({
    queryKey: notificationKeys.list(query),
    queryFn: () => listNotifications(query),
    staleTime: 15_000,
    refetchInterval: 30_000,
  })

  const items = listQuery.data?.items ?? []
  const unread = listQuery.data?.unreadCount ?? 0

  async function invalidate() {
    await queryClient.invalidateQueries({ queryKey: notificationKeys.all })
  }

  return (
    <PageContainer>
      <PageHeader
        title="Notifications"
        description="Leave decisions, announcements, and document reminders for you."
        actions={
          unread > 0 ? (
            <Button
              variant="outline"
              onClick={async () => {
                try {
                  await markAllNotificationsRead()
                  toast.success("All notifications marked as read")
                  await invalidate()
                } catch (error) {
                  toast.error(getErrorMessage(error, "Unable to mark notifications as read"))
                }
              }}
            >
              <CheckCheck />
              Mark all as read
            </Button>
          ) : null
        }
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <NativeSelect
          value={type}
          onChange={(event) => {
            setType(event.target.value as NotificationType | "all")
            setPage(1)
          }}
          aria-label="Type"
        >
          <option value="all">All types</option>
          {NOTIFICATION_TYPES.map((item) => (
            <option key={item} value={item}>
              {NOTIFICATION_TYPE_LABELS[item]}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect
          value={readFilter}
          onChange={(event) => {
            setReadFilter(event.target.value as "all" | "unread" | "read")
            setPage(1)
          }}
          aria-label="Read state"
        >
          <option value="all">All</option>
          <option value="unread">Unread</option>
          <option value="read">Read</option>
        </NativeSelect>
      </div>

      {listQuery.isLoading ? <LoadingSkeleton rows={6} /> : null}
      {listQuery.isError ? (
        <QueryErrorState
          title="Could not load notifications"
          message={getErrorMessage(listQuery.error, "Unable to load your inbox")}
          onRetry={() => void listQuery.refetch()}
        />
      ) : null}

      {listQuery.data && items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="When leave is decided, an announcement goes out, or a document is about to expire, it will show up here."
        />
      ) : null}

      {items.length > 0 ? (
        <Card>
          <CardContent className="divide-y p-0">
            {items.map((item) => {
              const Icon = NOTIFICATION_TYPE_ICONS[item.type]
              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-start gap-3 px-4 py-4",
                    !item.isRead && "bg-muted/40"
                  )}
                >
                  <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted">
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">{item.title}</p>
                      <StatusBadge
                        label={NOTIFICATION_TYPE_LABELS[item.type]}
                        tone={notificationTypeTone(item.type)}
                      />
                      {!item.isRead ? (
                        <span className="size-1.5 rounded-full bg-coral" />
                      ) : null}
                    </div>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.message}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {relativeNotificationTime(item.createdAt)}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {item.link ? (
                        <Button
                          nativeButton={false}
                          render={<Link href={notificationHref(item.link)} />}
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            if (!item.isRead) {
                              void markNotificationRead(item.id).then(invalidate)
                            }
                          }}
                        >
                          Open
                        </Button>
                      ) : null}
                      {!item.isRead ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={workingId === item.id}
                          onClick={async () => {
                            setWorkingId(item.id)
                            try {
                              await markNotificationRead(item.id)
                              await invalidate()
                            } catch (error) {
                              toast.error(getErrorMessage(error, "Unable to mark as read"))
                            } finally {
                              setWorkingId(null)
                            }
                          }}
                        >
                          Mark as read
                        </Button>
                      ) : null}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Delete notification"
                    disabled={workingId === item.id}
                    onClick={async () => {
                      setWorkingId(item.id)
                      try {
                        await deleteNotification(item.id)
                        toast.success("Notification deleted")
                        await invalidate()
                      } catch (error) {
                        toast.error(getErrorMessage(error, "Unable to delete"))
                      } finally {
                        setWorkingId(null)
                      }
                    }}
                  >
                    <Trash2 />
                  </Button>
                </div>
              )
            })}
          </CardContent>
        </Card>
      ) : null}

      {listQuery.data ? (
        <div className="mt-6">
          <ListPagination
            page={listQuery.data.page}
            totalPages={listQuery.data.totalPages}
            total={listQuery.data.total}
            onPageChange={setPage}
          />
        </div>
      ) : null}
    </PageContainer>
  )
}

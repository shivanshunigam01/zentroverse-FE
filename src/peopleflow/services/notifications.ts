import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type {
  AppNotification,
  NotificationList,
  NotificationListQuery,
} from "@hr/types/notifications"

export const notificationKeys = {
  all: ["notifications"] as const,
  list: (query: NotificationListQuery) => ["notifications", "list", query] as const,
  unread: ["notifications", "unread"] as const,
}

export async function listNotifications(query: NotificationListQuery = {}) {
  return apiClient<NotificationList>(`/notifications${toQueryString(query)}`)
}

export async function getUnreadNotificationCount() {
  return apiClient<{ unreadCount: number }>("/notifications/unread-count")
}

export async function markNotificationRead(id: string) {
  return apiClient<AppNotification>(`/notifications/${id}/read`, { method: "PATCH" })
}

export async function markAllNotificationsRead() {
  return apiClient<{ updated: number }>("/notifications/read-all", { method: "POST" })
}

export async function deleteNotification(id: string) {
  return apiClient<void>(`/notifications/${id}`, { method: "DELETE" })
}

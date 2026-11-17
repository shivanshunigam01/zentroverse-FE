export type NotificationType =
  | "leave"
  | "attendance"
  | "announcement"
  | "document"
  | "payroll"
  | "recruitment"
  | "system"

export type AppNotification = {
  id: string
  userId: string
  organizationId: string
  title: string
  message: string
  type: NotificationType
  link: string
  isRead: boolean
  metadata: Record<string, unknown>
  createdAt: string
}

export type NotificationListQuery = {
  type?: NotificationType
  isRead?: boolean
  page?: number
  limit?: number
}

export type NotificationList = {
  items: AppNotification[]
  unreadCount: number
  page: number
  limit: number
  total: number
  totalPages: number
}

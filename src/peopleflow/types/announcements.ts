import type { UserRole } from "@hr/types/auth"

export type AnnouncementCategory =
  | "general"
  | "event"
  | "policy"
  | "important"
  | "celebration"

export type AnnouncementPriority = "normal" | "high" | "urgent"

export type AnnouncementVisibility = "draft" | "scheduled" | "live" | "expired"

export type Announcement = {
  id: string
  organizationId: string
  title: string
  content: string
  excerpt: string
  category: AnnouncementCategory
  priority: AnnouncementPriority
  createdBy: { id: string; name: string } | null
  publishDate: string | null
  publishLabel: string | null
  expiryDate: string | null
  expiryLabel: string | null
  targetAudience: UserRole[]
  audienceLabel: string
  isPublished: boolean
  visibility: AnnouncementVisibility
  createdAt: string
  updatedAt: string
}

export type AnnouncementListQuery = {
  search?: string
  category?: AnnouncementCategory
  priority?: AnnouncementPriority
  visibility?: AnnouncementVisibility
  page?: number
  limit?: number
}

export type AnnouncementList = {
  items: Announcement[]
  featured: Announcement | null
  summary?: {
    live: number
    drafts: number
    scheduled: number
    expired: number
  }
  page: number
  limit: number
  total: number
  totalPages: number
}

export type AnnouncementWriteInput = {
  title: string
  content: string
  category: AnnouncementCategory
  priority?: AnnouncementPriority
  publishDate?: string
  expiryDate?: string
  targetAudience?: UserRole[]
  publish?: boolean
}

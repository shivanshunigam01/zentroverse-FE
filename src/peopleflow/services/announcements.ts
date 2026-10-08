import { apiClient } from "@hr/services/http"
import { toQueryString } from "@hr/lib/query-string"
import type {
  Announcement,
  AnnouncementList,
  AnnouncementListQuery,
  AnnouncementWriteInput,
} from "@hr/types/announcements"

export const announcementKeys = {
  all: ["announcements"] as const,
  list: (query: AnnouncementListQuery) => ["announcements", "list", query] as const,
  detail: (id: string) => ["announcements", id] as const,
}

export async function listAnnouncements(query: AnnouncementListQuery = {}) {
  return apiClient<AnnouncementList>(`/announcements${toQueryString(query)}`)
}

export async function getAnnouncement(id: string) {
  return apiClient<Announcement>(`/announcements/${id}`)
}

export async function createAnnouncement(body: AnnouncementWriteInput) {
  return apiClient<Announcement>("/announcements", { method: "POST", body })
}

export async function updateAnnouncement(id: string, body: Partial<AnnouncementWriteInput>) {
  return apiClient<Announcement>(`/announcements/${id}`, { method: "PATCH", body })
}

export async function publishAnnouncement(id: string) {
  return apiClient<Announcement>(`/announcements/${id}/publish`, { method: "POST" })
}

export async function unpublishAnnouncement(id: string) {
  return apiClient<Announcement>(`/announcements/${id}/unpublish`, { method: "POST" })
}

export async function deleteAnnouncement(id: string) {
  return apiClient<void>(`/announcements/${id}`, { method: "DELETE" })
}

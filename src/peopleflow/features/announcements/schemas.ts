import { z } from "zod"

import {
  ANNOUNCEMENT_AUDIENCE_ROLES,
  ANNOUNCEMENT_CATEGORIES,
  ANNOUNCEMENT_PRIORITIES,
} from "@hr/constants/announcements"

export const announcementFormSchema = z.object({
  title: z.string().trim().min(3, "Enter a title").max(160),
  content: z.string().trim().min(8, "Enter the announcement").max(8000),
  category: z.enum(ANNOUNCEMENT_CATEGORIES),
  priority: z.enum(ANNOUNCEMENT_PRIORITIES),
  publishDate: z.string().trim(),
  expiryDate: z.string().trim(),
  targetAudience: z.array(z.enum(ANNOUNCEMENT_AUDIENCE_ROLES)),
})

export type AnnouncementFormValues = z.infer<typeof announcementFormSchema>

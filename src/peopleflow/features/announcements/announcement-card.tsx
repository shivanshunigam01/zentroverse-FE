"use client"

import Link from "next/link"
import { MoreHorizontal } from "lucide-react"

import { Can } from "@hr/components/auth/can"
import { StatusBadge } from "@hr/components/shared/status-badge"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@hr/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@hr/components/ui/dropdown-menu"
import {
  ANNOUNCEMENT_CATEGORY_LABELS,
  ANNOUNCEMENT_PRIORITY_LABELS,
  ANNOUNCEMENT_VISIBILITY_LABELS,
  announcementCategoryTone,
  announcementPriorityTone,
  announcementVisibilityTone,
} from "@hr/constants/announcements"
import { PERMISSIONS } from "@hr/constants/permissions"
import { announcementPath } from "@hr/constants/paths"
import {
  ANNOUNCEMENT_CATEGORY_ICONS,
  ANNOUNCEMENT_CATEGORY_TINT,
} from "@hr/features/announcements/helpers"
import { cn } from "@hr/lib/utils"
import type { Announcement } from "@hr/types/announcements"

export function AnnouncementCard({
  announcement,
  canManage = false,
  onEdit,
  onPublish,
  onUnpublish,
  onDelete,
}: {
  announcement: Announcement
  canManage?: boolean
  onEdit?: (item: Announcement) => void
  onPublish?: (item: Announcement) => void
  onUnpublish?: (item: Announcement) => void
  onDelete?: (item: Announcement) => void
}) {
  const Icon = ANNOUNCEMENT_CATEGORY_ICONS[announcement.category]

  return (
    <Card size="sm" className="h-full">
      <CardHeader className="flex flex-row items-start gap-3">
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-xl",
            ANNOUNCEMENT_CATEGORY_TINT[announcement.category]
          )}
        >
          <Icon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <Link
            href={announcementPath(announcement.id)}
            className="line-clamp-2 font-heading font-medium tracking-tight hover:underline"
          >
            {announcement.title}
          </Link>
          <p className="mt-1 text-xs text-muted-foreground">
            {announcement.publishLabel ?? "Not scheduled"}
            {announcement.createdBy ? ` · ${announcement.createdBy.name}` : ""}
          </p>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">{announcement.excerpt}</p>
        <div className="flex flex-wrap gap-2">
          <StatusBadge
            label={ANNOUNCEMENT_CATEGORY_LABELS[announcement.category]}
            tone={announcementCategoryTone(announcement.category)}
          />
          {announcement.priority !== "normal" ? (
            <StatusBadge
              label={ANNOUNCEMENT_PRIORITY_LABELS[announcement.priority]}
              tone={announcementPriorityTone(announcement.priority)}
            />
          ) : null}
          {canManage && announcement.visibility !== "live" ? (
            <StatusBadge
              label={ANNOUNCEMENT_VISIBILITY_LABELS[announcement.visibility]}
              tone={announcementVisibilityTone(announcement.visibility)}
            />
          ) : null}
        </div>
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <p className="truncate text-xs text-muted-foreground">{announcement.audienceLabel}</p>
        <div className="flex items-center gap-1">
          <Button nativeButton={false} render={<Link href={announcementPath(announcement.id)} />} size="sm" variant="outline">
            Read
          </Button>
          {canManage ? (
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
                <MoreHorizontal />
                <span className="sr-only">Announcement actions</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit?.(announcement)}>Edit</DropdownMenuItem>
                {announcement.isPublished ? (
                  <DropdownMenuItem onClick={() => onUnpublish?.(announcement)}>Move to drafts</DropdownMenuItem>
                ) : (
                  <DropdownMenuItem onClick={() => onPublish?.(announcement)}>Publish</DropdownMenuItem>
                )}
                <Can permission={PERMISSIONS.ANNOUNCEMENTS_MANAGE}>
                  <DropdownMenuItem variant="destructive" onClick={() => onDelete?.(announcement)}>
                    Delete
                  </DropdownMenuItem>
                </Can>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>
      </CardFooter>
    </Card>
  )
}

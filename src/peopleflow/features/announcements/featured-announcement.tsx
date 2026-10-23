"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { StatusBadge } from "@hr/components/shared/status-badge"
import { Button } from "@hr/components/ui/button"
import {
  ANNOUNCEMENT_CATEGORY_LABELS,
  ANNOUNCEMENT_PRIORITY_LABELS,
  announcementCategoryTone,
  announcementPriorityTone,
} from "@hr/constants/announcements"
import { announcementPath } from "@hr/constants/paths"
import {
  ANNOUNCEMENT_CATEGORY_ICONS,
  ANNOUNCEMENT_CATEGORY_SURFACE,
} from "@hr/features/announcements/helpers"
import { cn } from "@hr/lib/utils"
import type { Announcement } from "@hr/types/announcements"

export function FeaturedAnnouncement({ announcement }: { announcement: Announcement }) {
  const Icon = ANNOUNCEMENT_CATEGORY_ICONS[announcement.category]

  return (
    <article
      className={cn(
        "overflow-hidden rounded-2xl bg-gradient-to-br ring-1 ring-border",
        ANNOUNCEMENT_CATEGORY_SURFACE[announcement.category]
      )}
    >
      <div className="flex flex-col gap-5 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-background/70 px-2.5 py-1 text-xs font-medium">
              <Icon className="size-3.5" />
              Featured
            </span>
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
          </div>
          <div className="space-y-2">
            <h2 className="font-heading text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
              {announcement.title}
            </h2>
            <p className="text-sm leading-6 text-muted-foreground sm:text-[15px]">
              {announcement.excerpt}
            </p>
          </div>
          <p className="text-xs text-muted-foreground">
            {announcement.publishLabel}
            {announcement.createdBy ? ` · ${announcement.createdBy.name}` : ""}
            {` · ${announcement.audienceLabel}`}
          </p>
        </div>
        <Button nativeButton={false} render={<Link href={announcementPath(announcement.id)} />} className="w-fit">
          Read announcement
          <ArrowRight />
        </Button>
      </div>
    </article>
  )
}

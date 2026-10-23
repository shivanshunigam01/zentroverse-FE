"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { Can } from "@hr/components/auth/can"
import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { ConfirmDialog } from "@hr/components/shared/confirm-dialog"
import { LoadingState } from "@hr/components/shared/loading-state"
import { StatusBadge } from "@hr/components/shared/status-badge"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent } from "@hr/components/ui/card"
import {
  ANNOUNCEMENT_CATEGORY_LABELS,
  ANNOUNCEMENT_PRIORITY_LABELS,
  ANNOUNCEMENT_VISIBILITY_LABELS,
  announcementCategoryTone,
  announcementPriorityTone,
  announcementVisibilityTone,
} from "@hr/constants/announcements"
import { PERMISSIONS } from "@hr/constants/permissions"
import { announcementEditPath, paths } from "@hr/constants/paths"
import {
  ANNOUNCEMENT_CATEGORY_ICONS,
  ANNOUNCEMENT_CATEGORY_SURFACE,
} from "@hr/features/announcements/helpers"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { useAccess } from "@hr/hooks/use-access"
import { dashboardKeys } from "@hr/services/dashboard"
import {
  announcementKeys,
  deleteAnnouncement,
  getAnnouncement,
  publishAnnouncement,
  unpublishAnnouncement,
} from "@hr/services/announcements"
import { getErrorMessage } from "@hr/services/http"
import { cn } from "@hr/lib/utils"

export function AnnouncementDetail({ announcementId }: { announcementId: string }) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { can } = useAccess()
  const canManage = can(PERMISSIONS.ANNOUNCEMENTS_MANAGE)
  const [pendingDelete, setPendingDelete] = useState(false)
  const [working, setWorking] = useState(false)

  const query = useQuery({
    queryKey: announcementKeys.detail(announcementId),
    queryFn: () => getAnnouncement(announcementId),
  })

  async function invalidate() {
    await queryClient.invalidateQueries({ queryKey: announcementKeys.all })
    await queryClient.invalidateQueries({ queryKey: dashboardKeys.summary })
  }

  if (query.isLoading) {
    return (
      <PageContainer width="narrow">
        <LoadingState label="Loading announcement" />
      </PageContainer>
    )
  }

  if (query.isError || !query.data) {
    return (
      <PageContainer width="narrow">
        <QueryErrorState
          title="Could not load announcement"
          message={getErrorMessage(query.error, "This update is unavailable")}
          onRetry={() => void query.refetch()}
        />
      </PageContainer>
    )
  }

  const item = query.data
  const Icon = ANNOUNCEMENT_CATEGORY_ICONS[item.category]

  return (
    <PageContainer width="narrow">
      <PageHeader
        eyebrow={ANNOUNCEMENT_CATEGORY_LABELS[item.category]}
        title={item.title}
        description={`${item.publishLabel ?? "Unscheduled"}${item.createdBy ? ` · ${item.createdBy.name}` : ""} · ${item.audienceLabel}`}
        actions={
          <>
            <Button nativeButton={false} render={<Link href={paths.announcements} />} variant="outline">
              Back to feed
            </Button>
            <Can permission={PERMISSIONS.ANNOUNCEMENTS_MANAGE}>
              <Button
                nativeButton={false}
                render={<Link href={announcementEditPath(item.id)} />}
                variant="outline"
              >
                Edit
              </Button>
              {item.isPublished ? (
                <Button
                  variant="outline"
                  onClick={async () => {
                    try {
                      await unpublishAnnouncement(item.id)
                      toast.success("Moved to drafts")
                      await invalidate()
                    } catch (error) {
                      toast.error(getErrorMessage(error, "Unable to unpublish"))
                    }
                  }}
                >
                  Unpublish
                </Button>
              ) : (
                <Button
                  onClick={async () => {
                    try {
                      await publishAnnouncement(item.id)
                      toast.success("Announcement published")
                      await invalidate()
                    } catch (error) {
                      toast.error(getErrorMessage(error, "Unable to publish"))
                    }
                  }}
                >
                  Publish
                </Button>
              )}
              <Button variant="outline" onClick={() => setPendingDelete(true)}>
                Delete
              </Button>
            </Can>
          </>
        }
      />

      <Card className={cn("overflow-hidden bg-gradient-to-br", ANNOUNCEMENT_CATEGORY_SURFACE[item.category])}>
        <CardContent className="space-y-5 pt-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-background/70">
              <Icon className="size-5" />
            </span>
            <StatusBadge
              label={ANNOUNCEMENT_CATEGORY_LABELS[item.category]}
              tone={announcementCategoryTone(item.category)}
            />
            {item.priority !== "normal" ? (
              <StatusBadge
                label={ANNOUNCEMENT_PRIORITY_LABELS[item.priority]}
                tone={announcementPriorityTone(item.priority)}
              />
            ) : null}
            {canManage ? (
              <StatusBadge
                label={ANNOUNCEMENT_VISIBILITY_LABELS[item.visibility]}
                tone={announcementVisibilityTone(item.visibility)}
              />
            ) : null}
          </div>
          <div className="whitespace-pre-wrap text-sm leading-7 text-foreground sm:text-[15px]">
            {item.content}
          </div>
          {item.expiryLabel ? (
            <p className="text-xs text-muted-foreground">Visible until {item.expiryLabel}.</p>
          ) : null}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={pendingDelete}
        onOpenChange={(open) => {
          if (!open && !working) setPendingDelete(false)
        }}
        title="Delete this announcement?"
        description="This removes it from the feed for everyone."
        confirmLabel="Delete"
        tone="danger"
        confirming={working}
        onConfirm={async () => {
          setWorking(true)
          try {
            await deleteAnnouncement(item.id)
            toast.success("Announcement deleted")
            await invalidate()
            router.push(paths.announcements)
          } catch (error) {
            toast.error(getErrorMessage(error, "Unable to delete this announcement"))
            setWorking(false)
          }
        }}
      />
    </PageContainer>
  )
}

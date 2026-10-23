"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Megaphone, Plus } from "lucide-react"
import { toast } from "sonner"

import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { ConfirmDialog } from "@hr/components/shared/confirm-dialog"
import { EmptyState } from "@hr/components/shared/empty-state"
import { LoadingSkeleton } from "@hr/components/shared/loading-state"
import { StatCard } from "@hr/components/shared/stat-card"
import { Button } from "@hr/components/ui/button"
import { Input } from "@hr/components/ui/input"
import {
  ANNOUNCEMENT_CATEGORIES,
  ANNOUNCEMENT_CATEGORY_LABELS,
  ANNOUNCEMENT_VISIBILITIES,
  ANNOUNCEMENT_VISIBILITY_LABELS,
} from "@hr/constants/announcements"
import { PERMISSIONS } from "@hr/constants/permissions"
import { announcementEditPath, paths } from "@hr/constants/paths"
import { AnnouncementCard } from "@hr/features/announcements/announcement-card"
import { FeaturedAnnouncement } from "@hr/features/announcements/featured-announcement"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { useAccess } from "@hr/hooks/use-access"
import { dashboardKeys } from "@hr/services/dashboard"
import {
  announcementKeys,
  deleteAnnouncement,
  listAnnouncements,
  publishAnnouncement,
  unpublishAnnouncement,
} from "@hr/services/announcements"
import { getErrorMessage } from "@hr/services/http"
import type { Announcement, AnnouncementCategory, AnnouncementVisibility } from "@hr/types/announcements"

export function AnnouncementsFeed() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { can } = useAccess()
  const canManage = can(PERMISSIONS.ANNOUNCEMENTS_MANAGE)
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState<AnnouncementCategory | "all">("all")
  const [visibility, setVisibility] = useState<AnnouncementVisibility | "all">("live")
  const [page, setPage] = useState(1)
  const [pendingDelete, setPendingDelete] = useState<Announcement | null>(null)
  const [working, setWorking] = useState(false)

  const query = {
    search: search.trim() || undefined,
    category: category === "all" ? undefined : category,
    visibility: canManage && visibility !== "all" ? visibility : undefined,
    page,
    limit: 12,
  }

  const listQuery = useQuery({
    queryKey: announcementKeys.list(query),
    queryFn: () => listAnnouncements(query),
  })

  const items = listQuery.data?.items ?? []
  const featured = listQuery.data?.featured
  const summary = listQuery.data?.summary
  const feedItems = featured ? items.filter((item) => item.id !== featured.id) : items
  const hasFilters = Boolean(search.trim() || category !== "all" || (canManage && visibility !== "live"))

  async function invalidate() {
    await queryClient.invalidateQueries({ queryKey: announcementKeys.all })
    await queryClient.invalidateQueries({ queryKey: dashboardKeys.summary })
  }

  return (
    <PageContainer width="wide">
      <PageHeader
        title="Announcements"
        description="Company news, policy notes, and celebrations — scan the feed or open a post for the full update."
        actions={
          canManage ? (
            <Button nativeButton={false} render={<Link href={paths.announcementNew} />}>
              <Plus />
              New announcement
            </Button>
          ) : null
        }
      />

      {summary && canManage ? (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Live" value={String(summary.live)} hint="Visible today" />
          <StatCard label="Drafts" value={String(summary.drafts)} hint="Not published yet" />
          <StatCard label="Scheduled" value={String(summary.scheduled)} hint="Goes live later" />
          <StatCard label="Expired" value={String(summary.expired)} hint="Past the end date" />
        </div>
      ) : null}

      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <Input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setPage(1)
          }}
          placeholder="Search titles and copy"
          className="lg:max-w-sm"
          aria-label="Search announcements"
        />
        <NativeSelect
          value={category}
          onChange={(event) => {
            setCategory(event.target.value as AnnouncementCategory | "all")
            setPage(1)
          }}
          aria-label="Category"
        >
          <option value="all">All categories</option>
          {ANNOUNCEMENT_CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {ANNOUNCEMENT_CATEGORY_LABELS[item]}
            </option>
          ))}
        </NativeSelect>
        {canManage ? (
          <NativeSelect
            value={visibility}
            onChange={(event) => {
              setVisibility(event.target.value as AnnouncementVisibility | "all")
              setPage(1)
            }}
            aria-label="Status"
          >
            <option value="all">All posts</option>
            {ANNOUNCEMENT_VISIBILITIES.map((item) => (
              <option key={item} value={item}>
                {ANNOUNCEMENT_VISIBILITY_LABELS[item]}
              </option>
            ))}
          </NativeSelect>
        ) : null}
      </div>

      {listQuery.isLoading ? <LoadingSkeleton rows={6} /> : null}
      {listQuery.isError ? (
        <QueryErrorState
          title="Could not load announcements"
          message={getErrorMessage(listQuery.error, "Unable to load the feed")}
          onRetry={() => void listQuery.refetch()}
        />
      ) : null}

      {listQuery.data && featured && visibility === "live" && !search.trim() ? (
        <div className="mb-6">
          <FeaturedAnnouncement announcement={featured} />
        </div>
      ) : null}

      {listQuery.data && items.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title={hasFilters ? "No announcements match" : "No announcements yet"}
          description={
            hasFilters
              ? "Try a different search or clear the filters."
              : canManage
                ? "Write a draft, then publish it when the company should see it."
                : "When HR posts an update, it will land here."
          }
          action={
            !hasFilters && canManage ? (
              <Button nativeButton={false} render={<Link href={paths.announcementNew} />}>
                <Plus />
                New announcement
              </Button>
            ) : null
          }
        />
      ) : null}

      {listQuery.data && feedItems.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {feedItems.map((announcement) => (
            <AnnouncementCard
              key={announcement.id}
              announcement={announcement}
              canManage={canManage}
              onEdit={(item) => router.push(announcementEditPath(item.id))}
              onPublish={async (item) => {
                try {
                  await publishAnnouncement(item.id)
                  toast.success("Announcement published")
                  await invalidate()
                } catch (error) {
                  toast.error(getErrorMessage(error, "Unable to publish"))
                }
              }}
              onUnpublish={async (item) => {
                try {
                  await unpublishAnnouncement(item.id)
                  toast.success("Moved to drafts")
                  await invalidate()
                } catch (error) {
                  toast.error(getErrorMessage(error, "Unable to unpublish"))
                }
              }}
              onDelete={setPendingDelete}
            />
          ))}
        </div>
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

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open && !working) setPendingDelete(null)
        }}
        title="Delete this announcement?"
        description="This removes it from the feed for everyone. Drafts and live posts are both removed."
        confirmLabel="Delete"
        tone="danger"
        confirming={working}
        onConfirm={async () => {
          if (!pendingDelete) return
          setWorking(true)
          try {
            await deleteAnnouncement(pendingDelete.id)
            toast.success("Announcement deleted")
            setPendingDelete(null)
            await invalidate()
          } catch (error) {
            toast.error(getErrorMessage(error, "Unable to delete this announcement"))
          } finally {
            setWorking(false)
          }
        }}
      />
    </PageContainer>
  )
}

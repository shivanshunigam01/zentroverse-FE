"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Controller } from "react-hook-form"
import { AlertCircle } from "lucide-react"
import { toast } from "sonner"

import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { LoadingState } from "@hr/components/shared/loading-state"
import { Alert, AlertDescription } from "@hr/components/ui/alert"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent } from "@hr/components/ui/card"
import { Checkbox } from "@hr/components/ui/checkbox"
import { Field, FieldError, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import { Textarea } from "@hr/components/ui/textarea"
import {
  ANNOUNCEMENT_AUDIENCE_ROLES,
  ANNOUNCEMENT_CATEGORIES,
  ANNOUNCEMENT_CATEGORY_LABELS,
  ANNOUNCEMENT_PRIORITIES,
  ANNOUNCEMENT_PRIORITY_LABELS,
} from "@hr/constants/announcements"
import { ROLE_LABELS } from "@hr/constants/roles"
import { announcementPath, paths } from "@hr/constants/paths"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { announcementFormSchema, type AnnouncementFormValues } from "@hr/features/announcements/schemas"
import { useAppForm } from "@hr/lib/form"
import { dashboardKeys } from "@hr/services/dashboard"
import {
  announcementKeys,
  createAnnouncement,
  getAnnouncement,
  updateAnnouncement,
} from "@hr/services/announcements"
import { getErrorMessage } from "@hr/services/http"
import type { AnnouncementWriteInput } from "@hr/types/announcements"

const emptyValues: AnnouncementFormValues = {
  title: "",
  content: "",
  category: "general",
  priority: "normal",
  publishDate: "",
  expiryDate: "",
  targetAudience: [],
}

function toPayload(values: AnnouncementFormValues, publish?: boolean): AnnouncementWriteInput {
  return {
    title: values.title,
    content: values.content,
    category: values.category,
    priority: values.priority,
    publishDate: values.publishDate || undefined,
    expiryDate: values.expiryDate || undefined,
    targetAudience: values.targetAudience,
    publish,
  }
}

export function AnnouncementForm({ announcementId }: { announcementId?: string }) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const isEdit = Boolean(announcementId)
  const [formError, setFormError] = useState<string | null>(null)
  const [publishing, setPublishing] = useState(false)

  const detailQuery = useQuery({
    queryKey: announcementKeys.detail(announcementId ?? ""),
    queryFn: () => getAnnouncement(announcementId!),
    enabled: Boolean(announcementId),
  })

  const form = useAppForm(announcementFormSchema, { defaultValues: emptyValues })

  useEffect(() => {
    const item = detailQuery.data
    if (!item) return
    form.reset({
      title: item.title,
      content: item.content,
      category: item.category,
      priority: item.priority,
      publishDate: item.publishDate ?? "",
      expiryDate: item.expiryDate ?? "",
      targetAudience: item.targetAudience.filter((role) =>
        ANNOUNCEMENT_AUDIENCE_ROLES.includes(role as (typeof ANNOUNCEMENT_AUDIENCE_ROLES)[number])
      ) as AnnouncementFormValues["targetAudience"],
    })
  }, [detailQuery.data, form])

  const submitting = form.formState.isSubmitting
  const busy = submitting || publishing
  const published = Boolean(detailQuery.data?.isPublished)

  async function invalidate() {
    await queryClient.invalidateQueries({ queryKey: announcementKeys.all })
    await queryClient.invalidateQueries({ queryKey: dashboardKeys.summary })
  }

  async function save(values: AnnouncementFormValues, publish?: boolean) {
    setFormError(null)
    const body = toPayload(values, publish)
    try {
      const saved = announcementId
        ? await updateAnnouncement(announcementId, body)
        : await createAnnouncement(body)
      await invalidate()
      toast.success(
        publish || saved.isPublished
          ? "Announcement published"
          : announcementId
            ? "Draft updated"
            : "Draft saved"
      )
      router.push(announcementPath(saved.id))
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to save this announcement"))
    }
  }

  if (isEdit && detailQuery.isLoading) {
    return (
      <PageContainer width="narrow">
        <LoadingState label="Loading announcement" />
      </PageContainer>
    )
  }

  if (isEdit && detailQuery.isError) {
    return (
      <PageContainer width="narrow">
        <QueryErrorState
          title="Could not load announcement"
          message={getErrorMessage(detailQuery.error, "Unable to load this announcement")}
          onRetry={() => void detailQuery.refetch()}
        />
      </PageContainer>
    )
  }

  return (
    <PageContainer width="narrow">
      <PageHeader
        title={isEdit ? "Edit announcement" : "New announcement"}
        description="Draft privately, then publish when the company should see it. Leave audience empty for everyone."
        actions={
          <Button nativeButton={false} render={<Link href={paths.announcements} />} variant="outline">
            Back to feed
          </Button>
        }
      />
      <Card>
        <CardContent className="pt-6">
          <form className="space-y-5" onSubmit={form.handleSubmit((values) => save(values))} noValidate>
            {formError ? (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}
            <FieldGroup>
              <Field data-invalid={!!form.formState.errors.title || undefined}>
                <FieldLabel htmlFor="announcement-title" required>
                  Title
                </FieldLabel>
                <Input id="announcement-title" placeholder="Office closed on Friday" {...form.register("title")} />
                <FieldError errors={[form.formState.errors.title]} />
              </Field>
              <Field data-invalid={!!form.formState.errors.content || undefined}>
                <FieldLabel htmlFor="announcement-content" required>
                  Content
                </FieldLabel>
                <Textarea
                  id="announcement-content"
                  rows={10}
                  placeholder="Share what people need to know and by when."
                  {...form.register("content")}
                />
                <FieldError errors={[form.formState.errors.content]} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="announcement-category">Category</FieldLabel>
                  <NativeSelect
                    id="announcement-category"
                    className="w-full min-w-0"
                    {...form.register("category")}
                  >
                    {ANNOUNCEMENT_CATEGORIES.map((item) => (
                      <option key={item} value={item}>
                        {ANNOUNCEMENT_CATEGORY_LABELS[item]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field>
                  <FieldLabel htmlFor="announcement-priority">Priority</FieldLabel>
                  <NativeSelect
                    id="announcement-priority"
                    className="w-full min-w-0"
                    {...form.register("priority")}
                  >
                    {ANNOUNCEMENT_PRIORITIES.map((item) => (
                      <option key={item} value={item}>
                        {ANNOUNCEMENT_PRIORITY_LABELS[item]}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!form.formState.errors.publishDate || undefined}>
                  <FieldLabel htmlFor="announcement-publish">Publish date</FieldLabel>
                  <Input id="announcement-publish" type="date" {...form.register("publishDate")} />
                  <FieldError errors={[form.formState.errors.publishDate]} />
                </Field>
                <Field data-invalid={!!form.formState.errors.expiryDate || undefined}>
                  <FieldLabel htmlFor="announcement-expiry">Expiry date</FieldLabel>
                  <Input id="announcement-expiry" type="date" {...form.register("expiryDate")} />
                  <FieldError errors={[form.formState.errors.expiryDate]} />
                </Field>
              </div>
              <Field>
                <FieldLabel>Audience</FieldLabel>
                <p className="text-xs text-muted-foreground">
                  Leave all unchecked to share with the whole company.
                </p>
                <Controller
                  control={form.control}
                  name="targetAudience"
                  render={({ field }) => (
                    <div className="mt-2 grid gap-2 sm:grid-cols-3">
                      {ANNOUNCEMENT_AUDIENCE_ROLES.map((role) => (
                        <label key={role} className="flex items-center gap-2 text-sm">
                          <Checkbox
                            checked={field.value.includes(role)}
                            onCheckedChange={(checked) => {
                              field.onChange(
                                ANNOUNCEMENT_AUDIENCE_ROLES.filter((item) =>
                                  item === role ? Boolean(checked) : field.value.includes(item)
                                )
                              )
                            }}
                          />
                          {ROLE_LABELS[role]}
                        </label>
                      ))}
                    </div>
                  )}
                />
              </Field>
            </FieldGroup>
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="submit"
                variant="outline"
                disabled={busy}
              >
                {busy && !publishing ? "Saving" : published ? "Save changes" : "Save draft"}
              </Button>
              {!published ? (
                <Button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setPublishing(true)
                    void form.handleSubmit(async (values) => {
                      await save(values, true)
                    })().finally(() => setPublishing(false))
                  }}
                >
                  {publishing ? "Publishing" : "Publish"}
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  )
}

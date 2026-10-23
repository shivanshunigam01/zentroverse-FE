"use client"

import { useState } from "react"
import Link from "next/link"
import { Component, FolderOpen, Palette, Sparkles } from "lucide-react"
import { toast } from "sonner"
import { z } from "zod"

import { ConfirmDialog } from "@hr/components/shared/confirm-dialog"
import { EmptyState } from "@hr/components/shared/empty-state"
import { LoadingState } from "@hr/components/shared/loading-state"
import { StatusBadge } from "@hr/components/shared/status-badge"
import { StatCard } from "@hr/components/shared/stat-card"
import { Preview, ShowcaseSection } from "@hr/features/design-system/preview"
import { Button } from "@hr/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import { Textarea } from "@hr/components/ui/textarea"
import { useAppForm } from "@hr/lib/form"

const sampleFormSchema = z.object({
  fullName: z.string().min(2, "Enter at least 2 characters"),
  email: z.string().email("Enter a valid email"),
  notes: z.string().optional(),
})

function SampleForm() {
  const form = useAppForm(sampleFormSchema, {
    defaultValues: {
      fullName: "",
      email: "",
      notes: "",
    },
  })

  return (
    <form
      className="space-y-5"
      onSubmit={form.handleSubmit(() => {
        toast.success("Form validated", {
          description: "React Hook Form and Zod are wired up.",
        })
      })}
    >
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="fullName">Full name</FieldLabel>
          <Input id="fullName" {...form.register("fullName")} />
          <FieldError errors={[form.formState.errors.fullName]} />
        </Field>
        <Field>
          <FieldLabel htmlFor="sample-email">Work email</FieldLabel>
          <Input id="sample-email" type="email" {...form.register("email")} />
          <FieldError errors={[form.formState.errors.email]} />
        </Field>
        <Field>
          <FieldLabel htmlFor="notes">Notes</FieldLabel>
          <Textarea id="notes" {...form.register("notes")} />
        </Field>
      </FieldGroup>
      <Button type="submit">Validate sample</Button>
    </form>
  )
}

export function PatternGallery() {
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <div className="space-y-12">
      <ShowcaseSection
        title="Page metrics"
        description="Generic statistic cards for dashboards. Values stay presentational until modules exist."
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Primitives" value="32" hint="shadcn/ui building blocks" icon={Component} />
          <StatCard label="Tokens" value="9" hint="Core brand colors" icon={Palette} />
          <StatCard label="Patterns" value="4" hint="Ready for product screens" icon={Sparkles} />
        </div>
      </ShowcaseSection>

      <ShowcaseSection
        title="Form recipe"
        description="React Hook Form, Zod, and Field primitives. Use this shape for every future module form."
      >
        <Preview className="max-w-lg">
          <SampleForm />
        </Preview>
      </ShowcaseSection>

      <ShowcaseSection
        title="Empty state"
        description="Friendly, not apologetic. Explain what is missing and offer a next step."
      >
        <EmptyState
          icon={FolderOpen}
          title="Nothing here yet"
          description="Business modules will appear in this shell. The empty state is ready before the data is."
          action={
            <Button
              nativeButton={false}
              render={<Link href="/components" />}
              variant="outline"
            >
              Browse components
            </Button>
          }
        />
      </ShowcaseSection>

      <ShowcaseSection
        title="Loading state"
        description="Keep waiting states as calm as empty states. Say what is happening."
      >
        <LoadingState
          label="Preparing this view"
          description="Use LoadingState for full sections and Skeleton for inline placeholders."
        />
      </ShowcaseSection>

      <ShowcaseSection
        title="Status language"
        description="Keep statuses short. Color is secondary to the label."
      >
        <Preview className="flex flex-wrap gap-2">
          <StatusBadge label="Draft" tone="muted" />
          <StatusBadge label="In review" tone="warning" />
          <StatusBadge label="Live" tone="success" />
          <StatusBadge label="Priority" tone="brand" />
          <StatusBadge label="Archived" tone="danger" />
        </Preview>
      </ShowcaseSection>

      <ShowcaseSection
        title="Confirm dialog"
        description="Destructive or irreversible actions always confirm. The copy should name the consequence."
      >
        <Preview>
          <Button variant="destructive" onClick={() => setConfirmOpen(true)}>
            Archive sample
          </Button>
          <ConfirmDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            title="Archive this sample?"
            description="This is a pattern preview. Nothing is permanently removed."
            confirmLabel="Archive"
            tone="danger"
            onConfirm={() => {
              toast("Archived in the demo only")
              setConfirmOpen(false)
            }}
          />
        </Preview>
      </ShowcaseSection>
    </div>
  )
}

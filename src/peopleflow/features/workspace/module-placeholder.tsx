import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

import { EmptyState } from "@hr/components/shared/empty-state"
import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"

type ModulePlaceholderProps = {
  title: string
  description: string
  icon: LucideIcon
  actions?: ReactNode
}

export function ModulePlaceholder({
  title,
  description,
  icon,
  actions,
}: ModulePlaceholderProps) {
  return (
    <PageContainer>
      <PageHeader title={title} description={description} actions={actions} />
      <EmptyState
        icon={icon}
        title={`${title} is ready for data`}
        description="This screen is part of the authenticated shell. Records, forms, and APIs will land here later — the layout is already wired."
      />
    </PageContainer>
  )
}

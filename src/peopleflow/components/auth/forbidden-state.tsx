"use client"

import Link from "next/link"
import { ShieldOff } from "lucide-react"

import { EmptyState } from "@hr/components/shared/empty-state"
import { PageContainer } from "@hr/components/layout/page-container"
import { Button } from "@hr/components/ui/button"
import { paths } from "@hr/constants/paths"

export function ForbiddenState({
  title = "You do not have access",
  description = "This part of PeopleFlow is limited to another role. Ask an administrator if you need it.",
}: {
  title?: string
  description?: string
}) {
  return (
    <PageContainer breadcrumbs={false}>
      <EmptyState
        icon={ShieldOff}
        title={title}
        description={description}
        action={
          <Button nativeButton={false} render={<Link href={paths.dashboard} />}>
            Back to dashboard
          </Button>
        }
      />
    </PageContainer>
  )
}

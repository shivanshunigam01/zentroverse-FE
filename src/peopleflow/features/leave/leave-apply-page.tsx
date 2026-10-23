"use client"

import Link from "next/link"

import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent } from "@hr/components/ui/card"
import { paths } from "@hr/constants/paths"
import { LeaveApplyForm } from "@hr/features/leave/leave-apply-form"

export function LeaveApplyPage() {
  return (
    <PageContainer width="narrow">
      <PageHeader
        title="Apply leave"
        description="Working days are counted from the organization calendar, excluding weekends and holidays."
        actions={
          <Button nativeButton={false} render={<Link href={paths.leave} />} variant="outline">
            Back to leave
          </Button>
        }
      />
      <Card>
        <CardContent className="pt-6">
          <LeaveApplyForm />
        </CardContent>
      </Card>
    </PageContainer>
  )
}

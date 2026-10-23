"use client"

import Link from "next/link"

import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { ChangePasswordForm } from "@hr/features/auth/change-password-form"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import { paths } from "@hr/constants/paths"

export function ChangePasswordPageView() {
  return (
    <PageContainer>
      <PageHeader
        title="Change password"
        description="Choose a new password with at least 8 characters, including a letter and a number."
        actions={
          <Button nativeButton={false} render={<Link href={paths.profile} />} variant="outline">
            Back to profile
          </Button>
        }
      />
      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>Update password</CardTitle>
          <CardDescription>
            Other sessions will end after a successful change.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm />
        </CardContent>
      </Card>
    </PageContainer>
  )
}

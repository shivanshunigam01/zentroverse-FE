"use client"

import Link from "next/link"

import { Can } from "@hr/components/auth/can"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import { PERMISSIONS } from "@hr/constants/permissions"
import { paths } from "@hr/constants/paths"

export function OrganizationSettingsCard() {
  return (
    <Can permission={PERMISSIONS.SETTINGS_MANAGE}>
      <Card>
        <CardHeader>
          <CardTitle>Organization</CardTitle>
          <CardDescription>
            Company profile, working hours, and workspace defaults.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button nativeButton={false} render={<Link href={paths.organization} />} variant="outline">
            Open organization settings
          </Button>
        </CardContent>
      </Card>
    </Can>
  )
}

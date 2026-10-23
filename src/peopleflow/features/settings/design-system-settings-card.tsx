"use client"

import Link from "next/link"

import { Can } from "@hr/components/auth/can"
import { designSystemNavigation } from "@hr/constants/navigation"
import { PERMISSIONS } from "@hr/constants/permissions"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"

export function DesignSystemSettingsCard() {
  return (
    <Can permission={PERMISSIONS.DESIGN_SYSTEM_READ}>
      <Card>
        <CardHeader>
          <CardTitle>Design system</CardTitle>
          <CardDescription>
            Existing foundation routes stay available from the product shell.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-2">
          {designSystemNavigation[0]?.items?.map((item: any) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm transition-colors hover:bg-muted/70"
            >
              <span className="font-medium">{item.title}</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                {item.description}
              </span>
            </Link>
          ))}
        </CardContent>
      </Card>
    </Can>
  )
}

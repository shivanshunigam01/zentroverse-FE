"use client"

import { toast } from "sonner"

import { Can } from "@hr/components/auth/can"
import { Button } from "@hr/components/ui/button"
import type { Permission } from "@hr/constants/permissions"

export function ModuleManageAction({
  label,
  permission,
}: {
  label: string
  permission: Permission
}) {
  return (
    <Can permission={permission}>
      <Button
        onClick={() =>
          toast("Action is gated by role", {
            description: `${label} is visible because your role includes ${permission}.`,
          })
        }
      >
        {label}
      </Button>
    </Can>
  )
}

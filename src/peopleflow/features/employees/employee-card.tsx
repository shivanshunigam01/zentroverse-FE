"use client"

import Link from "next/link"
import { MoreHorizontal } from "lucide-react"

import { Can } from "@hr/components/auth/can"
import { StatusBadge } from "@hr/components/shared/status-badge"
import { Avatar, AvatarFallback, AvatarImage } from "@hr/components/ui/avatar"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@hr/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@hr/components/ui/dropdown-menu"
import { PERMISSIONS } from "@hr/constants/permissions"
import { employeeEditPath, employeePath } from "@hr/constants/paths"
import { statusLabel, statusTone } from "@hr/features/employees/helpers"
import { getInitials } from "@hr/lib/utils"
import { getDummyAvatarUrl } from "@hr/lib/dummy-avatar"
import type { Employee } from "@hr/types/employees"

export function EmployeeCard({
  employee,
  onActivate,
  onDeactivate,
}: {
  employee: Employee
  onActivate?: (employee: Employee) => void
  onDeactivate?: (employee: Employee) => void
}) {
  const active = employee.employmentStatus === "active"

  return (
    <Card size="sm" className="h-full">
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar size="lg" className="size-12">
            <AvatarImage src={employee.profileImage || getDummyAvatarUrl(employee.id || employee.fullName)} alt="" />
            <AvatarFallback>{getInitials(employee.fullName)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate font-heading font-medium">{employee.fullName}</p>
            <p className="truncate text-xs text-muted-foreground">{employee.employeeCode}</p>
          </div>
        </div>
        <StatusBadge
          label={statusLabel(employee.employmentStatus)}
          tone={statusTone(employee.employmentStatus)}
        />
      </CardHeader>
      <CardContent className="space-y-1 text-sm">
        <p className="truncate">{employee.designation?.title ?? "No designation"}</p>
        <p className="truncate text-muted-foreground">
          {employee.department?.name ?? "No department"}
        </p>
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <Button
          nativeButton={false}
          size="sm"
          variant="outline"
          render={<Link href={employeePath(employee.id)} />}
        >
          View
        </Button>
        <Can permission={PERMISSIONS.EMPLOYEES_MANAGE}>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
              <MoreHorizontal />
              <span className="sr-only">Employee actions</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                nativeButton={false}
                render={<Link href={employeeEditPath(employee.id)} />}
              >
                Edit
              </DropdownMenuItem>
              {active ? (
                <DropdownMenuItem variant="destructive" onClick={() => onDeactivate?.(employee)}>
                  Deactivate
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onClick={() => onActivate?.(employee)}>Activate</DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </Can>
      </CardFooter>
    </Card>
  )
}

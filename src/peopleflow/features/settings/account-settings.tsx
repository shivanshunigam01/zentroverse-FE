
import Link from "next/link"

import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import { paths } from "@hr/constants/paths"
import { formatRole } from "@hr/constants/roles"
import { ChangePasswordForm } from "@hr/features/auth/change-password-form"
import { useAuthStore } from "@hr/store/auth-store"

export function AccountSettings() {
  const user = useAuthStore((state) => state.user)

  if (!user) {
    return null
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Signed in as</CardTitle>
          <CardDescription>Your Zentroverse account. Management and team see different tools.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div>
            <p className="text-muted-foreground">Name</p>
            <p className="font-medium">{user.name}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Email</p>
            <p className="font-medium">{user.email}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Role</p>
            <p className="font-medium">{formatRole(user.role)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Organization</p>
            <p className="font-medium">{user.organizationName ?? "—"}</p>
          </div>
          {user.employeeId ? (
            <div>
              <p className="text-muted-foreground">Employee ID</p>
              <p className="font-medium">{user.employeeId}</p>
            </div>
          ) : null}
          <Button nativeButton={false} render={<Link href={paths.profile} />} variant="outline">
            Open full profile
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Change password</CardTitle>
          <CardDescription>
            Use a new password with at least 8 characters, including a letter and a number.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm />
        </CardContent>
      </Card>
    </div>
  )
}

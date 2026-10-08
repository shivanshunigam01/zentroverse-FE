
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { Pencil, KeyRound } from "lucide-react"

import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { UserAvatar } from "@hr/components/layout/user-avatar"
import { LoadingState } from "@hr/components/shared/loading-state"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import { Badge } from "@hr/components/ui/badge"
import { GENDER_LABELS, type Gender } from "@hr/constants/employees"
import { paths } from "@hr/constants/paths"
import { formatRole } from "@hr/constants/roles"
import {
  formatProfileDate,
  formatProfileDateTime,
  splitDisplayName,
} from "@hr/features/profile/helpers"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { isApiError, getErrorMessage } from "@hr/services/http"
import { employeeKeys, getMyEmployee } from "@hr/services/employees"
import { useAuthStore } from "@hr/store/auth-store"

function Fact({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium">{value?.trim() ? value : "—"}</p>
    </div>
  )
}

export function ProfileView() {
  const user = useAuthStore((state) => state.user)
  const employeeQuery = useQuery({
    queryKey: employeeKeys.me,
    queryFn: getMyEmployee,
    retry: false,
  })

  if (!user) {
    return null
  }

  const employeeMissing = isApiError(employeeQuery.error) && employeeQuery.error.status === 404
  const employee = employeeMissing ? null : employeeQuery.data
  const names = splitDisplayName(employee?.fullName || user.name)
  const address = employee?.address

  if (employeeQuery.isLoading) {
    return (
      <PageContainer>
        <LoadingState label="Loading profile" description="Fetching your account details." />
      </PageContainer>
    )
  }

  if (employeeQuery.isError && !employeeMissing) {
    return (
      <PageContainer>
        <QueryErrorState
          title="Unable to load profile"
          message={getErrorMessage(employeeQuery.error, "Unable to load your profile")}
          onRetry={() => void employeeQuery.refetch()}
        />
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Account"
        title="My profile"
        description="Your Zentroverse profile. What you can open depends on your role."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button nativeButton={false} render={<Link href={paths.profileEdit} />} variant="outline">
              <Pencil />
              Edit Profile
            </Button>
            <Button nativeButton={false} render={<Link href={paths.changePassword} />} variant="outline">
              <KeyRound />
              Change Password
            </Button>
          </div>
        }
      />

      <div className="space-y-4">
        <Card className="overflow-hidden">
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
            <UserAvatar name={user.name} src={user.profileImage || employee?.profileImage} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="font-heading text-xl font-semibold">
                {names.firstName} {names.lastName}
              </p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Badge variant="brand">{formatRole(user.role)}</Badge>
                <Badge variant={user.isActive ? "success" : "destructive"}>
                  {user.isActive ? "Active" : "Disabled"}
                </Badge>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">{user.organizationName ?? "—"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Personal information</CardTitle>
            <CardDescription>Contact and identity details from your record.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Fact label="First name" value={employee?.firstName ?? names.firstName} />
            <Fact label="Last name" value={employee?.lastName ?? names.lastName} />
            <Fact label="Email" value={user.email} />
            {employee ? (
              <>
                <Fact label="Phone" value={employee.phone} />
                <Fact label="Date of birth" value={formatProfileDate(employee.dateOfBirth)} />
                <Fact
                  label="Gender"
                  value={employee.gender ? GENDER_LABELS[employee.gender as Gender] : "—"}
                />
                <Fact label="Address" value={address?.line1} />
                <Fact label="City" value={address?.city} />
                <Fact label="State" value={address?.state} />
                <Fact label="Country" value={address?.country} />
              </>
            ) : (
              <p className="sm:col-span-2 lg:col-span-3 text-sm text-muted-foreground">
                Additional personal fields appear once an employee record is linked to this account.
              </p>
            )}
          </CardContent>
        </Card>

        {employee ? (
          <Card>
            <CardHeader>
              <CardTitle>Professional information</CardTitle>
              <CardDescription>Role details maintained by your organization.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Fact label="Employee ID" value={employee.employeeCode} />
              <Fact label="Department" value={employee.department?.name} />
              <Fact label="Designation" value={employee.designation?.title} />
              <Fact label="Reporting manager" value={employee.manager?.fullName} />
              <Fact label="Joining date" value={formatProfileDate(employee.joiningDate)} />
            </CardContent>
          </Card>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle>Account information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Fact label="Role" value={formatRole(user.role)} />
            <Fact label="Account status" value={user.isActive ? "Active" : "Disabled"} />
            <Fact label="Last login" value={formatProfileDateTime(user.lastLogin)} />
            <Fact label="Account created" value={formatProfileDateTime(user.createdAt)} />
            {user.employeeId ? <Fact label="Employee ID" value={user.employeeId} /> : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Security</CardTitle>
            <CardDescription>
              Changing your password issues a new session and signs out other devices.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              Active session list is not available. You are signed in on this browser.
            </p>
            <Button nativeButton={false} render={<Link href={paths.changePassword} />}>
              Change Password
            </Button>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  )
}

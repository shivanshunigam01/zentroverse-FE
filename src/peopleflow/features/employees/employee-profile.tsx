"use client"

import { useState } from "react"
import Link from "next/link"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { Can } from "@hr/components/auth/can"
import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { ConfirmDialog } from "@hr/components/shared/confirm-dialog"
import { LoadingState } from "@hr/components/shared/loading-state"
import { StatusBadge } from "@hr/components/shared/status-badge"
import { Avatar, AvatarFallback, AvatarImage } from "@hr/components/ui/avatar"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@hr/components/ui/tabs"
import {
  EMERGENCY_RELATIONSHIP_LABELS,
  EMPLOYMENT_TYPE_LABELS,
  GENDER_LABELS,
  WORK_LOCATION_LABELS,
  type EmergencyRelationship,
  type EmploymentType,
  type Gender,
  type WorkLocation,
} from "@hr/constants/employees"
import { PERMISSIONS } from "@hr/constants/permissions"
import { employeeEditPath, paths } from "@hr/constants/paths"
import { formatRole } from "@hr/constants/roles"
import { AttendanceHistoryTable } from "@hr/features/attendance/attendance-history"
import { LeaveProfilePanel } from "@hr/features/leave/leave-profile-panel"
import { DocumentProfilePanel } from "@hr/features/documents/document-profile-panel"
import { AssetProfilePanel } from "@hr/features/assets/asset-profile-panel"
import { PayrollProfilePanel } from "@hr/features/payroll/payroll-profile-panel"
import { PerformanceProfilePanel } from "@hr/features/performance/performance-profile-panel"
import { statusLabel, statusTone } from "@hr/features/employees/helpers"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { attendanceKeys, listAttendance } from "@hr/services/attendance"
import { dashboardKeys } from "@hr/services/dashboard"
import { getErrorMessage } from "@hr/services/http"
import {
  activateEmployee,
  deactivateEmployee,
  employeeKeys,
  getEmployee,
} from "@hr/services/employees"
import { getInitials } from "@hr/lib/utils"
import { getDummyAvatarUrl } from "@hr/lib/dummy-avatar"
import { useAuthStore } from "@hr/store/auth-store"
import type { Employee } from "@hr/types/employees"

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium">{value || "—"}</p>
    </div>
  )
}

export function EmployeeProfile({ employeeId }: { employeeId: string }) {
  const queryClient = useQueryClient()
  const currentUser = useAuthStore((state) => state.user)
  const [pendingAction, setPendingAction] = useState<"activate" | "deactivate" | null>(null)
  const [working, setWorking] = useState(false)

  const query = useQuery({
    queryKey: employeeKeys.detail(employeeId),
    queryFn: () => getEmployee(employeeId),
  })

  const attendanceQuery = useQuery({
    queryKey: attendanceKeys.list({ employeeId, limit: 31, page: 1 }),
    queryFn: () => listAttendance({ employeeId, limit: 31, page: 1 }),
    enabled: query.isSuccess,
  })

  const employee = query.data

  async function confirmStatus() {
    if (!pendingAction || !employee) {
      return
    }

    setWorking(true)

    try {
      if (pendingAction === "activate") {
        await activateEmployee(employee.id)
        toast.success("Employee activated")
      } else {
        await deactivateEmployee(employee.id)
        toast.success("Employee deactivated")
      }
      await queryClient.invalidateQueries({ queryKey: ["employees"] })
      await queryClient.invalidateQueries({ queryKey: employeeKeys.detail(employeeId) })
      await queryClient.invalidateQueries({ queryKey: dashboardKeys.summary })
      setPendingAction(null)
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to update this employee"))
    } finally {
      setWorking(false)
    }
  }

  if (query.isLoading) {
    return (
      <PageContainer>
        <PageHeader title="Employee profile" description="People record." />
        <LoadingState label="Loading profile" />
      </PageContainer>
    )
  }

  if (query.isError || !employee) {
    return (
      <PageContainer>
        <PageHeader title="Employee profile" description="People record." />
        <QueryErrorState
          title="Could not load this profile"
          message={getErrorMessage(query.error, "You may not have access to this employee.")}
          onRetry={() => query.refetch()}
        />
      </PageContainer>
    )
  }

  const isSelf = currentUser?.id === employee.userId
  const address = [
    employee.address.line1,
    employee.address.line2,
    employee.address.city,
    employee.address.state,
    employee.address.postalCode,
    employee.address.country,
  ]
    .filter(Boolean)
    .join(", ")

  return (
    <PageContainer>
      <PageHeader
        title={employee.fullName}
        description={`${employee.employeeCode} · ${employee.designation?.title ?? "No designation"}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Can permission={PERMISSIONS.EMPLOYEES_MANAGE}>
              <Button
                nativeButton={false}
                variant="outline"
                render={<Link href={employeeEditPath(employee.id)} />}
              >
                Edit
              </Button>
              {employee.employmentStatus === "active" && !isSelf ? (
                <Button variant="destructive" onClick={() => setPendingAction("deactivate")}>
                  Deactivate
                </Button>
              ) : employee.employmentStatus !== "active" ? (
                <Button onClick={() => setPendingAction("activate")}>Activate</Button>
              ) : null}
            </Can>
            <Button nativeButton={false} variant="ghost" render={<Link href={paths.employees} />}>
              Directory
            </Button>
          </div>
        }
      />

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <Avatar className="size-16" size="lg">
          <AvatarImage src={employee.profileImage || getDummyAvatarUrl(employee.id || employee.fullName)} alt="" />
          <AvatarFallback className="text-base">{getInitials(employee.fullName)}</AvatarFallback>
        </Avatar>
        <div className="space-y-1">
          <StatusBadge
            label={statusLabel(employee.employmentStatus)}
            tone={statusTone(employee.employmentStatus)}
          />
          <p className="text-sm text-muted-foreground">
            {employee.department?.name ?? "No department"}
            {employee.user?.email ? ` · ${employee.user.email}` : ""}
            {isSelf ? " · You" : ""}
          </p>
        </div>
      </div>

      <Tabs defaultValue="overview">
        <TabsList variant="line" className="mb-4 w-full flex-wrap justify-start">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="personal">Personal</TabsTrigger>
          <TabsTrigger value="employment">Employment</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="leave">Leave</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="assets">Assets</TabsTrigger>
          <Can anyOf={[PERMISSIONS.PAYROLL_READ, PERMISSIONS.PAYROLL_MANAGE]}>
            <TabsTrigger value="payroll">Payroll</TabsTrigger>
          </Can>
          <Can
            anyOf={[
              PERMISSIONS.PERFORMANCE_READ,
              PERMISSIONS.PERFORMANCE_READ_TEAM,
              PERMISSIONS.PERFORMANCE_READ_SELF,
              PERMISSIONS.PERFORMANCE_MANAGE,
            ]}
          >
            <TabsTrigger value="performance">Performance</TabsTrigger>
          </Can>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Overview</CardTitle>
              <CardDescription>Key facts for this people record.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Fact label="Employee code" value={employee.employeeCode} />
              <Fact label="Department" value={employee.department?.name ?? ""} />
              <Fact label="Designation" value={employee.designation?.title ?? ""} />
              <Fact label="Manager" value={employee.manager?.fullName ?? ""} />
              <Fact label="Joining date" value={employee.joiningDate ?? ""} />
              <Fact
                label="Work location"
                value={WORK_LOCATION_LABELS[employee.workLocation as WorkLocation] ?? employee.workLocation}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="personal">
          <Card>
            <CardHeader>
              <CardTitle>Personal information</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Fact label="First name" value={employee.firstName} />
              <Fact label="Last name" value={employee.lastName} />
              <Fact label="Phone" value={employee.phone} />
              <Fact label="Date of birth" value={employee.dateOfBirth ?? ""} />
              <Fact
                label="Gender"
                value={employee.gender ? GENDER_LABELS[employee.gender as Gender] : ""}
              />
              <Fact label="Address" value={address} />
              <Fact label="Emergency contact" value={employee.emergencyContact.name} />
              <Fact
                label="Relationship"
                value={
                  employee.emergencyContact.relationship
                    ? EMERGENCY_RELATIONSHIP_LABELS[
                        employee.emergencyContact.relationship as EmergencyRelationship
                      ]
                    : ""
                }
              />
              <Fact label="Emergency phone" value={employee.emergencyContact.phone} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="employment">
          <Card>
            <CardHeader>
              <CardTitle>Employment</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Fact label="Work email" value={employee.user?.email ?? ""} />
              <Fact label="Role" value={employee.user ? formatRole(employee.user.role) : ""} />
              <Fact label="Department" value={employee.department?.name ?? ""} />
              <Fact label="Designation" value={employee.designation?.title ?? ""} />
              <Fact label="Manager" value={employee.manager?.fullName ?? ""} />
              <Fact
                label="Employment type"
                value={EMPLOYMENT_TYPE_LABELS[employee.employmentType as EmploymentType]}
              />
              <Fact label="Status" value={statusLabel(employee.employmentStatus)} />
              <Fact
                label="Work location"
                value={WORK_LOCATION_LABELS[employee.workLocation as WorkLocation]}
              />
              <Fact label="Joining date" value={employee.joiningDate ?? ""} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="attendance">
          <Card>
            <CardHeader className="flex-row items-start justify-between gap-3">
              <div>
                <CardTitle>Attendance</CardTitle>
                <CardDescription>Recent check-ins for this person.</CardDescription>
              </div>
              <Button nativeButton={false} render={<Link href={paths.attendance} />} variant="outline" size="sm">
                Open attendance
              </Button>
            </CardHeader>
            <CardContent>
              {attendanceQuery.isLoading ? <LoadingState label="Loading attendance" /> : null}
              {attendanceQuery.isError ? (
                <QueryErrorState
                  title="Could not load attendance"
                  message={getErrorMessage(attendanceQuery.error, "Unable to load attendance")}
                  onRetry={() => void attendanceQuery.refetch()}
                />
              ) : null}
              {attendanceQuery.data ? (
                <AttendanceHistoryTable records={attendanceQuery.data.items} />
              ) : null}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="leave">
          <LeaveProfilePanel employeeId={employee.id} />
        </TabsContent>
        <TabsContent value="documents">
          <DocumentProfilePanel employeeId={employee.id} />
        </TabsContent>
        <TabsContent value="assets">
          <AssetProfilePanel employeeId={employee.id} />
        </TabsContent>
        <Can anyOf={[PERMISSIONS.PAYROLL_READ, PERMISSIONS.PAYROLL_MANAGE]}>
          <TabsContent value="payroll">
            <PayrollProfilePanel employeeId={employee.id} />
          </TabsContent>
        </Can>
        <Can
          anyOf={[
            PERMISSIONS.PERFORMANCE_READ,
            PERMISSIONS.PERFORMANCE_READ_TEAM,
            PERMISSIONS.PERFORMANCE_READ_SELF,
            PERMISSIONS.PERFORMANCE_MANAGE,
          ]}
        >
          <TabsContent value="performance">
            <PerformanceProfilePanel employeeId={employee.id} />
          </TabsContent>
        </Can>
      </Tabs>

      <ConfirmDialog
        open={Boolean(pendingAction)}
        onOpenChange={(open) => {
          if (!open && !working) {
            setPendingAction(null)
          }
        }}
        title={pendingAction === "deactivate" ? "Deactivate this employee?" : "Activate this employee?"}
        description={
          pendingAction === "deactivate"
            ? `${employee.fullName} will lose access until they are activated again.`
            : `${employee.fullName} will be able to sign in again.`
        }
        confirmLabel={pendingAction === "deactivate" ? "Deactivate" : "Activate"}
        tone={pendingAction === "deactivate" ? "danger" : "default"}
        confirming={working}
        onConfirm={confirmStatus}
      />
    </PageContainer>
  )
}

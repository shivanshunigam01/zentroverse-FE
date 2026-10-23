"use client"

import { motion } from "framer-motion"

import { Can } from "@hr/components/auth/can"
import { PERMISSIONS } from "@hr/constants/permissions"
import { ActivityTimeline } from "@hr/features/dashboard/activity-timeline"
import { AttendanceChart } from "@hr/features/dashboard/attendance-chart"
import { DashboardHeader } from "@hr/features/dashboard/dashboard-header"
import { DashboardSkeleton } from "@hr/features/dashboard/dashboard-skeleton"
import { DepartmentChart } from "@hr/features/dashboard/department-chart"
import { MetricColumn } from "@hr/features/dashboard/metric-cards"
import { TeamSummaryCard } from "@hr/features/dashboard/team-summary-card"
import { UpcomingBirthdays } from "@hr/features/dashboard/upcoming-birthdays"
import { UpcomingHolidays } from "@hr/features/dashboard/upcoming-holidays"
import { UpcomingLeaves } from "@hr/features/dashboard/upcoming-leaves"
import { useDashboard } from "@hr/features/dashboard/use-dashboard"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { dashboardItem, dashboardList } from "@hr/lib/motion"
import { getErrorMessage } from "@hr/services/http"

export function DashboardView() {
  const query = useDashboard()

  if (query.isLoading) {
    return <DashboardSkeleton />
  }

  if (query.isError || !query.data) {
    return (
      <div className="space-y-6">
        <DashboardHeader />
        <QueryErrorState
          title="Could not load the dashboard"
          message={getErrorMessage(query.error, "Unable to load dashboard data")}
          onRetry={() => void query.refetch()}
        />
      </div>
    )
  }

  const dashboard = query.data

  return (
    <motion.div
      className="space-y-6"
      variants={dashboardList}
      initial="hidden"
      animate="show"
    >
      <motion.div variants={dashboardItem}>
        <DashboardHeader />
      </motion.div>

      <div className="grid items-stretch gap-4 xl:grid-cols-12">
        <Can anyOf={[PERMISSIONS.EMPLOYEES_READ, PERMISSIONS.EMPLOYEES_READ_TEAM]}>
          <motion.div variants={dashboardItem} className="xl:col-span-7">
            <TeamSummaryCard
              totals={dashboard.totals}
              employeeGrowth={dashboard.employeeGrowth}
              recentHires={dashboard.recentHires}
            />
          </motion.div>
        </Can>
        <motion.div variants={dashboardItem} className="xl:col-span-5">
          <MetricColumn dashboard={dashboard} />
        </motion.div>
      </div>

      <div className="grid items-stretch gap-4 lg:grid-cols-12">
        <Can
          anyOf={[
            PERMISSIONS.ATTENDANCE_READ,
            PERMISSIONS.ATTENDANCE_READ_TEAM,
            PERMISSIONS.ATTENDANCE_READ_SELF,
          ]}
        >
          <motion.div variants={dashboardItem} className="lg:col-span-7">
            <AttendanceChart data={dashboard.attendanceTrend} />
          </motion.div>
        </Can>
        <Can permission={PERMISSIONS.DEPARTMENTS_READ}>
          <motion.div variants={dashboardItem} className="lg:col-span-5">
            <DepartmentChart
              departments={dashboard.departmentDistribution}
              totalEmployees={dashboard.totals.employees}
            />
          </motion.div>
        </Can>
      </div>

      <div className="grid items-stretch gap-4 lg:grid-cols-12">
        <Can
          anyOf={[
            PERMISSIONS.LEAVE_READ,
            PERMISSIONS.LEAVE_READ_TEAM,
            PERMISSIONS.LEAVE_APPROVE_TEAM,
          ]}
        >
          <motion.div variants={dashboardItem} className="lg:col-span-4">
            <UpcomingLeaves leaves={dashboard.upcomingLeaves} />
          </motion.div>
        </Can>
        <motion.div variants={dashboardItem} className="lg:col-span-4">
          <ActivityTimeline items={dashboard.activities} />
        </motion.div>
        <div className="grid gap-4 lg:col-span-4">
          <Can anyOf={[PERMISSIONS.EMPLOYEES_READ, PERMISSIONS.EMPLOYEES_READ_TEAM]}>
            <motion.div variants={dashboardItem}>
              <UpcomingBirthdays people={dashboard.upcomingBirthdays} />
            </motion.div>
          </Can>
          <motion.div variants={dashboardItem}>
            <UpcomingHolidays holidays={dashboard.upcomingHolidays} />
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}

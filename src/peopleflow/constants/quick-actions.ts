import {
  Briefcase,
  Building2,
  CalendarCheck,
  ClipboardCheck,
  LogIn,
  LogOut,
  UserRound,
  UserPlus,
  Users,
  BadgeCheck,
  FileText,
  Landmark,
  Umbrella,
  type LucideIcon,
} from "lucide-react"

import { PERMISSIONS, type Permission } from "@hr/constants/permissions"
import { paths } from "@hr/constants/paths"
import type { UserRole } from "@hr/types/auth"

export type QuickAction = {
  id: string
  label: string
  description: string
  href: string
  icon: LucideIcon
  permission?: Permission
  roles?: readonly UserRole[]
  external?: boolean
}

const ADMIN_ROLES = ["SUPER_ADMIN", "HR_ADMIN"] as const satisfies readonly UserRole[]

export const quickActions: QuickAction[] = [
  {
    id: "add-employee",
    label: "Add Employee",
    description: "Create a people record",
    href: paths.employeeNew,
    icon: UserPlus,
    permission: PERMISSIONS.EMPLOYEES_MANAGE,
    roles: ADMIN_ROLES,
  },
  {
    id: "add-department",
    label: "Add Department",
    description: "Create an organization unit",
    href: paths.departmentNew,
    icon: Landmark,
    permission: PERMISSIONS.DEPARTMENTS_MANAGE,
    roles: ["SUPER_ADMIN"],
  },
  {
    id: "add-designation",
    label: "Add Designation",
    description: "Define a job title",
    href: paths.designationNew,
    icon: BadgeCheck,
    permission: PERMISSIONS.DESIGNATIONS_MANAGE,
    roles: ["SUPER_ADMIN"],
  },
  {
    id: "create-client",
    label: "Create Recruitment Client",
    description: "Add a hiring client",
    href: paths.clientNew,
    icon: Building2,
    permission: PERMISSIONS.RECRUITMENT_MANAGE,
    roles: ["SUPER_ADMIN"],
  },
  {
    id: "create-mandate",
    label: "Create Recruitment Mandate",
    description: "Open a hiring mandate",
    href: paths.mandateNew,
    icon: FileText,
    permission: PERMISSIONS.RECRUITMENT_MANAGE,
    roles: ADMIN_ROLES,
  },
  {
    id: "add-candidate",
    label: "Add Candidate",
    description: "Add a consultancy candidate",
    href: paths.candidateNew,
    icon: Users,
    permission: PERMISSIONS.RECRUITMENT_MANAGE,
    roles: ADMIN_ROLES,
  },
  {
    id: "create-job",
    label: "Create Job",
    description: "Post an internal hiring role",
    href: paths.jobCreate,
    icon: Briefcase,
    permission: PERMISSIONS.RECRUITMENT_MANAGE,
    roles: ["SUPER_ADMIN"],
  },
  {
    id: "career-page",
    label: "View Career Page",
    description: "Open the public careers site",
    href: paths.careers,
    icon: Briefcase,
    permission: PERMISSIONS.RECRUITMENT_READ,
    roles: ["SUPER_ADMIN"],
    external: true,
  },
  {
    id: "schedule-interview",
    label: "Schedule Interview",
    description: "Book a candidate interview",
    href: paths.interviewNew,
    icon: CalendarCheck,
    permission: PERMISSIONS.RECRUITMENT_MANAGE,
    roles: ["HR_ADMIN"],
  },
  {
    id: "manage-leave",
    label: "Manage Leave Requests",
    description: "Review time-off requests",
    href: paths.leave,
    icon: Umbrella,
    permission: PERMISSIONS.LEAVE_MANAGE,
    roles: ["HR_ADMIN"],
  },
  {
    id: "view-team",
    label: "View Team",
    description: "See people on your team",
    href: paths.employees,
    icon: Users,
    permission: PERMISSIONS.EMPLOYEES_READ_TEAM,
    roles: ["MANAGER"],
  },
  {
    id: "approve-leave",
    label: "Approve Leave",
    description: "Decide team time-off requests",
    href: paths.leave,
    icon: ClipboardCheck,
    permission: PERMISSIONS.LEAVE_APPROVE_TEAM,
    roles: ["MANAGER"],
  },
  {
    id: "view-attendance",
    label: "View Attendance",
    description: "Review team presence",
    href: paths.attendance,
    icon: CalendarCheck,
    permission: PERMISSIONS.ATTENDANCE_READ_TEAM,
    roles: ["MANAGER"],
  },
  {
    id: "check-in",
    label: "Check In",
    description: "Start your workday",
    href: paths.attendanceCheckIn,
    icon: LogIn,
    permission: PERMISSIONS.ATTENDANCE_CHECK_IN,
    roles: ["EMPLOYEE", "MANAGER"],
  },
  {
    id: "check-out",
    label: "Check Out",
    description: "End your workday",
    href: paths.attendanceCheckOut,
    icon: LogOut,
    permission: PERMISSIONS.ATTENDANCE_CHECK_IN,
    roles: ["EMPLOYEE", "MANAGER"],
  },
  {
    id: "apply-leave",
    label: "Apply Leave",
    description: "Request time away",
    href: paths.leaveNew,
    icon: Umbrella,
    permission: PERMISSIONS.LEAVE_CREATE_SELF,
    roles: ["EMPLOYEE"],
  },
  {
    id: "view-profile",
    label: "View Profile",
    description: "Open your account profile",
    href: paths.profile,
    icon: UserRound,
    roles: ["EMPLOYEE"],
  },
]

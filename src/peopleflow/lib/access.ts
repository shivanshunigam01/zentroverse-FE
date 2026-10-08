import { PERMISSIONS, ROLE_PERMISSIONS, type Permission } from "@hr/constants/permissions"
import { paths } from "@hr/constants/paths"
import type { PublicUser, UserRole } from "@hr/types/auth"

export function getPermissionsForRole(role: UserRole): Permission[] {
  return [...ROLE_PERMISSIONS[role]]
}

export function resolvePermissions(user: Pick<PublicUser, "role" | "permissions"> | null) {
  if (!user) {
    return []
  }

  if (user.permissions?.length) {
    return user.permissions
  }

  return getPermissionsForRole(user.role)
}

export function hasPermission(
  user: Pick<PublicUser, "role" | "permissions"> | null,
  permission: Permission
) {
  if (!user) {
    return false
  }

  if (user.role === "SUPER_ADMIN") {
    return true
  }

  return resolvePermissions(user).includes(permission)
}

export function hasAnyPermission(
  user: Pick<PublicUser, "role" | "permissions"> | null,
  permissions: readonly Permission[]
) {
  return permissions.some((permission) => hasPermission(user, permission))
}

export function hasAllPermissions(
  user: Pick<PublicUser, "role" | "permissions"> | null,
  permissions: readonly Permission[]
) {
  return permissions.length > 0 && permissions.every((permission) => hasPermission(user, permission))
}

export const ROUTE_PERMISSIONS: Record<string, Permission[]> = {
  [paths.dashboard]: [PERMISSIONS.DASHBOARD_READ],
  [paths.employees]: [
    PERMISSIONS.EMPLOYEES_READ,
    PERMISSIONS.EMPLOYEES_READ_TEAM,
    PERMISSIONS.EMPLOYEES_READ_SELF,
  ],
  [paths.attendance]: [
    PERMISSIONS.ATTENDANCE_READ,
    PERMISSIONS.ATTENDANCE_READ_TEAM,
    PERMISSIONS.ATTENDANCE_READ_SELF,
  ],
  [paths.leave]: [
    PERMISSIONS.LEAVE_READ,
    PERMISSIONS.LEAVE_READ_TEAM,
    PERMISSIONS.LEAVE_READ_SELF,
    PERMISSIONS.LEAVE_APPROVE_TEAM,
    PERMISSIONS.LEAVE_CREATE_SELF,
  ],
  [paths.leaveNew]: [PERMISSIONS.LEAVE_CREATE_SELF],
  [paths.organization]: [PERMISSIONS.SETTINGS_MANAGE],
  [paths.departments]: [PERMISSIONS.DEPARTMENTS_READ],
  [paths.designations]: [PERMISSIONS.DESIGNATIONS_READ],
  [paths.documents]: [
    PERMISSIONS.DOCUMENTS_READ,
    PERMISSIONS.DOCUMENTS_READ_SELF,
    PERMISSIONS.DOCUMENTS_MANAGE,
  ],
  [paths.assets]: [PERMISSIONS.ASSETS_READ, PERMISSIONS.ASSETS_READ_SELF, PERMISSIONS.ASSETS_MANAGE],
  [paths.announcements]: [PERMISSIONS.ANNOUNCEMENTS_READ, PERMISSIONS.ANNOUNCEMENTS_MANAGE],
  [paths.announcementNew]: [PERMISSIONS.ANNOUNCEMENTS_MANAGE],
  [paths.payroll]: [
    PERMISSIONS.PAYROLL_READ,
    PERMISSIONS.PAYROLL_MANAGE,
    PERMISSIONS.PAYROLL_READ_SELF,
  ],
  [paths.jobs]: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.recruitment]: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.recruitmentReports]: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.clients]: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.clientNew]: [PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.agreements]: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.agreementNew]: [PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.mandates]: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.mandateNew]: [PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.pipeline]: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.jobApplications]: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.candidates]: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.candidateNew]: [PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.consents]: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.consentNew]: [PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.evaluations]: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.evaluationNew]: [PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.submissions]: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.submissionNew]: [PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.interviews]: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.interviewNew]: [PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.aiInterviews]: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.offers]: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.offerNew]: [PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.followUps]: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.followUpNew]: [PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.joinings]: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.joiningNew]: [PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.invoices]: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.invoiceNew]: [PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.payments]: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.paymentNew]: [PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.guarantees]: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.guaranteeNew]: [PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.replacements]: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.replacementNew]: [PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.auditLogs]: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
  [paths.performance]: [
    PERMISSIONS.PERFORMANCE_READ,
    PERMISSIONS.PERFORMANCE_READ_TEAM,
    PERMISSIONS.PERFORMANCE_READ_SELF,
    PERMISSIONS.PERFORMANCE_MANAGE,
  ],
  [paths.reports]: [PERMISSIONS.REPORTS_READ],
  [paths.settings]: [PERMISSIONS.SETTINGS_READ],
  [paths.profile]: [PERMISSIONS.SETTINGS_READ],
  [paths.profileEdit]: [PERMISSIONS.SETTINGS_READ],
  [paths.changePassword]: [PERMISSIONS.SETTINGS_READ],
  [paths.designSystem]: [PERMISSIONS.DESIGN_SYSTEM_READ],
  [paths.foundations]: [PERMISSIONS.DESIGN_SYSTEM_READ],
  [paths.components]: [PERMISSIONS.DESIGN_SYSTEM_READ],
  [paths.patterns]: [PERMISSIONS.DESIGN_SYSTEM_READ],
}

export function getRoutePermissions(pathname: string) {
  const exact = ROUTE_PERMISSIONS[pathname]
  if (exact) {
    return exact
  }

  if (
    pathname.startsWith(`${paths.employees}/`) &&
    (pathname.endsWith("/new") || pathname.endsWith("/edit"))
  ) {
    return [PERMISSIONS.EMPLOYEES_MANAGE]
  }

  if (
    pathname.startsWith(`${paths.departments}/`) &&
    (pathname.endsWith("/new") || pathname.endsWith("/edit"))
  ) {
    return [PERMISSIONS.DEPARTMENTS_MANAGE]
  }

  if (
    pathname.startsWith(`${paths.designations}/`) &&
    (pathname.endsWith("/new") || pathname.endsWith("/edit"))
  ) {
    return [PERMISSIONS.DESIGNATIONS_MANAGE]
  }

  if (
    pathname.startsWith(`${paths.announcements}/`) &&
    (pathname.endsWith("/new") || pathname.endsWith("/edit"))
  ) {
    return [PERMISSIONS.ANNOUNCEMENTS_MANAGE]
  }

  if (
    pathname.startsWith(`${paths.clients}/`) &&
    (pathname.endsWith("/new") || pathname.endsWith("/edit"))
  ) {
    return [PERMISSIONS.RECRUITMENT_MANAGE]
  }

  if (
    pathname.startsWith(`${paths.agreements}/`) &&
    (pathname.endsWith("/new") || pathname.endsWith("/edit"))
  ) {
    return [PERMISSIONS.RECRUITMENT_MANAGE]
  }

  if (
    pathname.startsWith(`${paths.mandates}/`) &&
    (pathname.endsWith("/new") || pathname.endsWith("/edit"))
  ) {
    return [PERMISSIONS.RECRUITMENT_MANAGE]
  }

  if (
    pathname.startsWith(`${paths.candidates}/`) &&
    (pathname.endsWith("/new") || pathname.endsWith("/edit"))
  ) {
    return [PERMISSIONS.RECRUITMENT_MANAGE]
  }

  if (
    pathname.startsWith(`${paths.consents}/`) &&
    (pathname.endsWith("/new") || pathname.endsWith("/edit"))
  ) {
    return [PERMISSIONS.RECRUITMENT_MANAGE]
  }

  if (
    pathname.startsWith(`${paths.evaluations}/`) &&
    (pathname.endsWith("/new") || pathname.endsWith("/edit"))
  ) {
    return [PERMISSIONS.RECRUITMENT_MANAGE]
  }

  if (
    pathname.startsWith(`${paths.submissions}/`) &&
    (pathname.endsWith("/new") || pathname.endsWith("/edit"))
  ) {
    return [PERMISSIONS.RECRUITMENT_MANAGE]
  }

  if (
    pathname.startsWith(`${paths.interviews}/`) &&
    (pathname.endsWith("/new") || pathname.endsWith("/edit"))
  ) {
    return [PERMISSIONS.RECRUITMENT_MANAGE]
  }

  if (
    pathname.startsWith(`${paths.offers}/`) &&
    (pathname.endsWith("/new") || pathname.endsWith("/edit"))
  ) {
    return [PERMISSIONS.RECRUITMENT_MANAGE]
  }

  if (
    pathname.startsWith(`${paths.followUps}/`) &&
    (pathname.endsWith("/new") || pathname.endsWith("/edit"))
  ) {
    return [PERMISSIONS.RECRUITMENT_MANAGE]
  }

  if (
    pathname.startsWith(`${paths.joinings}/`) &&
    (pathname.endsWith("/new") || pathname.endsWith("/edit"))
  ) {
    return [PERMISSIONS.RECRUITMENT_MANAGE]
  }

  if (
    pathname.startsWith(`${paths.invoices}/`) &&
    (pathname.endsWith("/new") || pathname.endsWith("/edit"))
  ) {
    return [PERMISSIONS.RECRUITMENT_MANAGE]
  }

  if (
    pathname.startsWith(`${paths.payments}/`) &&
    (pathname.endsWith("/new") || pathname.endsWith("/edit"))
  ) {
    return [PERMISSIONS.RECRUITMENT_MANAGE]
  }

  if (
    pathname.startsWith(`${paths.guarantees}/`) &&
    (pathname.endsWith("/new") || pathname.endsWith("/edit"))
  ) {
    return [PERMISSIONS.RECRUITMENT_MANAGE]
  }

  if (
    pathname.startsWith(`${paths.replacements}/`) &&
    (pathname.endsWith("/new") || pathname.endsWith("/edit"))
  ) {
    return [PERMISSIONS.RECRUITMENT_MANAGE]
  }

  const match = Object.entries(ROUTE_PERMISSIONS).find(
    ([href]) => href !== paths.dashboard && pathname.startsWith(`${href}/`)
  )

  return match?.[1]
}

export function canAccessPath(
  user: Pick<PublicUser, "role" | "permissions"> | null,
  pathname: string
) {
  const required = getRoutePermissions(pathname)

  if (!required) {
    return Boolean(user)
  }

  return hasAnyPermission(user, required)
}

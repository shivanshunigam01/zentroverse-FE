/** PeopleFlow is mounted under `/hr/*` in create-space (see App.tsx). */
export const HR_BASE = "/hr"

function hr(path: string): string {
  const qIndex = path.indexOf("?")
  const pathname = qIndex >= 0 ? path.slice(0, qIndex) : path
  const query = qIndex >= 0 ? path.slice(qIndex) : ""
  const segment = pathname.startsWith("/") ? pathname : `/${pathname}`
  return `${HR_BASE}${segment}${query}`
}

export const paths = {
  login: hr("/login"),
  register: hr("/register"),
  forgotPassword: hr("/forgot-password"),
  resetPassword: hr("/reset-password"),
  dashboard: hr("/dashboard"),
  organization: hr("/organization"),
  employees: hr("/employees"),
  employeeNew: hr("/employees/new"),
  attendance: hr("/attendance"),
  attendanceCheckIn: hr("/attendance?action=check-in"),
  attendanceCheckOut: hr("/attendance?action=check-out"),
  leave: hr("/leave"),
  leaveNew: hr("/leave/new"),
  departments: hr("/departments"),
  departmentNew: hr("/departments/new"),
  designations: hr("/designations"),
  designationNew: hr("/designations/new"),
  documents: hr("/documents"),
  assets: hr("/assets"),
  announcements: hr("/announcements"),
  announcementNew: hr("/announcements/new"),
  notifications: hr("/notifications"),
  payroll: hr("/payroll"),
  jobs: hr("/jobs"),
  recruitment: hr("/recruitment"),
  clients: hr("/recruitment/clients"),
  clientNew: hr("/recruitment/clients/new"),
  agreements: hr("/recruitment/agreements"),
  agreementNew: hr("/recruitment/agreements/new"),
  mandates: hr("/recruitment/mandates"),
  mandateNew: hr("/recruitment/mandates/new"),
  pipeline: hr("/recruitment/pipeline"),
  careers: hr("/careers"),
  candidates: hr("/recruitment/candidates"),
  candidateNew: hr("/recruitment/candidates/new"),
  consents: hr("/recruitment/consents"),
  consentNew: hr("/recruitment/consents/new"),
  evaluations: hr("/recruitment/evaluations"),
  evaluationNew: hr("/recruitment/evaluations/new"),
  submissions: hr("/recruitment/submissions"),
  submissionNew: hr("/recruitment/submissions/new"),
  interviews: hr("/recruitment/interviews"),
  interviewNew: hr("/recruitment/interviews/new"),
  aiInterviews: hr("/recruitment/ai-interviews"),
  offers: hr("/recruitment/offers"),
  offerNew: hr("/recruitment/offers/new"),
  followUps: hr("/recruitment/pre-joining"),
  followUpNew: hr("/recruitment/pre-joining/new"),
  jobApplications: hr("/recruitment/applications"),
  joinings: hr("/recruitment/joinings"),
  joiningNew: hr("/recruitment/joinings/new"),
  invoices: hr("/recruitment/invoices"),
  invoiceNew: hr("/recruitment/invoices/new"),
  payments: hr("/recruitment/payments"),
  paymentNew: hr("/recruitment/payments/new"),
  guarantees: hr("/recruitment/guarantees"),
  guaranteeNew: hr("/recruitment/guarantees/new"),
  replacements: hr("/recruitment/replacements"),
  replacementNew: hr("/recruitment/replacements/new"),
  auditLogs: hr("/recruitment/audit-logs"),
  recruitmentReports: hr("/recruitment/reports"),
  recruitmentDashboard: hr("/recruitment"),
  performance: hr("/performance"),
  performanceIncrements: hr("/performance/increments"),
  reports: hr("/reports"),
  settings: hr("/settings"),
  profile: hr("/profile"),
  profileEdit: hr("/profile/edit"),
  changePassword: hr("/profile/change-password"),
  jobCreate: hr("/jobs?create=1"),
  designSystem: hr("/design-system"),
  foundations: hr("/foundations"),
  components: hr("/components"),
  patterns: hr("/patterns"),
} as const

export type AppPath = (typeof paths)[keyof typeof paths]

export function employeePath(id: string) {
  return `${paths.employees}/${id}`
}

export function employeeEditPath(id: string) {
  return `${paths.employees}/${id}/edit`
}

export function departmentEditPath(id: string) {
  return `${paths.departments}/${id}/edit`
}

export function designationEditPath(id: string) {
  return `${paths.designations}/${id}/edit`
}

export function announcementPath(id: string) {
  return `${paths.announcements}/${id}`
}

export function announcementEditPath(id: string) {
  return `${paths.announcements}/${id}/edit`
}

export function clientEditPath(id: string) {
  return `${paths.clients}/${id}/edit`
}

export function agreementEditPath(id: string) {
  return `${paths.agreements}/${id}/edit`
}

export function mandateEditPath(id: string) {
  return `${paths.mandates}/${id}/edit`
}

export function careersPath(orgSlug?: string) {
  return orgSlug ? `${paths.careers}/${orgSlug}` : paths.careers
}

export function careerJobPath(mandateId: string) {
  return `${paths.careers}/${mandateId}`
}

export function candidateEditPath(id: string) {
  return `${paths.candidates}/${id}/edit`
}

export function consentEditPath(id: string) {
  return `${paths.consents}/${id}/edit`
}

export function evaluationEditPath(id: string) {
  return `${paths.evaluations}/${id}/edit`
}

export function submissionEditPath(id: string) {
  return `${paths.submissions}/${id}/edit`
}

export function interviewEditPath(id: string) {
  return `${paths.interviews}/${id}/edit`
}

export function aiInterviewPath(id: string) {
  return `${paths.aiInterviews}/${id}`
}

export function offerEditPath(id: string) {
  return `${paths.offers}/${id}/edit`
}

export function followUpEditPath(id: string) {
  return `${paths.followUps}/${id}/edit`
}

export function joiningEditPath(id: string) {
  return `${paths.joinings}/${id}/edit`
}

export function invoiceEditPath(id: string) {
  return `${paths.invoices}/${id}/edit`
}

export function paymentEditPath(id: string) {
  return `${paths.payments}/${id}/edit`
}

export function guaranteeEditPath(id: string) {
  return `${paths.guarantees}/${id}/edit`
}

export function replacementEditPath(id: string) {
  return `${paths.replacements}/${id}/edit`
}

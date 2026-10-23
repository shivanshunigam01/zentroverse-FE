export const paths = {
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  dashboard: "/dashboard",
  organization: "/organization",
  employees: "/employees",
  employeeNew: "/employees/new",
  attendance: "/attendance",
  attendanceCheckIn: "/attendance?action=check-in",
  attendanceCheckOut: "/attendance?action=check-out",
  leave: "/leave",
  leaveNew: "/leave/new",
  departments: "/departments",
  departmentNew: "/departments/new",
  designations: "/designations",
  designationNew: "/designations/new",
  documents: "/documents",
  assets: "/assets",
  announcements: "/announcements",
  announcementNew: "/announcements/new",
  notifications: "/notifications",
  payroll: "/payroll",
  jobs: "/jobs",
  recruitment: "/recruitment",
  clients: "/recruitment/clients",
  clientNew: "/recruitment/clients/new",
  agreements: "/recruitment/agreements",
  agreementNew: "/recruitment/agreements/new",
  mandates: "/recruitment/mandates",
  mandateNew: "/recruitment/mandates/new",
  pipeline: "/recruitment/pipeline",
  careers: "/careers",
  candidates: "/recruitment/candidates",
  candidateNew: "/recruitment/candidates/new",
  consents: "/recruitment/consents",
  consentNew: "/recruitment/consents/new",
  evaluations: "/recruitment/evaluations",
  evaluationNew: "/recruitment/evaluations/new",
  submissions: "/recruitment/submissions",
  submissionNew: "/recruitment/submissions/new",
  interviews: "/recruitment/interviews",
  interviewNew: "/recruitment/interviews/new",
  aiInterviews: "/recruitment/ai-interviews",
  offers: "/recruitment/offers",
  offerNew: "/recruitment/offers/new",
  followUps: "/recruitment/pre-joining",
  followUpNew: "/recruitment/pre-joining/new",
  jobApplications: "/recruitment/applications",
  joinings: "/recruitment/joinings",
  joiningNew: "/recruitment/joinings/new",
  invoices: "/recruitment/invoices",
  invoiceNew: "/recruitment/invoices/new",
  payments: "/recruitment/payments",
  paymentNew: "/recruitment/payments/new",
  guarantees: "/recruitment/guarantees",
  guaranteeNew: "/recruitment/guarantees/new",
  replacements: "/recruitment/replacements",
  replacementNew: "/recruitment/replacements/new",
  auditLogs: "/recruitment/audit-logs",
  recruitmentReports: "/recruitment/reports",
  recruitmentDashboard: "/recruitment",
  performance: "/performance",
  performanceIncrements: "/performance/increments",
  reports: "/reports",
  settings: "/settings",
  profile: "/profile",
  profileEdit: "/profile/edit",
  changePassword: "/profile/change-password",
  jobCreate: "/jobs?create=1",
  designSystem: "/design-system",
  foundations: "/foundations",
  components: "/components",
  patterns: "/patterns",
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

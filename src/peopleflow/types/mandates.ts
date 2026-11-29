import type {
  MandateFeeType,
  MandatePriority,
  MandateStatus,
  MandateWorkMode,
} from "@hr/constants/mandates"

export type MandateClientRef = {
  id: string
  companyName: string
  status: string
  industry: string
}

export type MandateAgreementRef = {
  id: string
  agreementNumber: string
  status: string
}

export type MandateUserRef = {
  id: string
  name: string
  email: string
  role: string
}

export type MandateClientApproval = {
  name: string
  title: string
  email: string
  typedName: string
  approvedAt: string
  evidenceUrl: string
  consentConfirmed: boolean
  recordedBy: MandateUserRef | null
}

export type RecruitmentMandate = {
  id: string
  organizationId: string
  clientId: string
  client: MandateClientRef | null
  agreementId: string
  agreement: MandateAgreementRef | null
  clientApproval: MandateClientApproval
  mandateNumber: string
  position: string
  department: string
  employmentType: string
  vacancies: number
  location: string
  workMode: MandateWorkMode
  workModeLabel: string
  reportingTo: string
  experience: { minimum: number; maximum: number }
  salary: { minimum: number; maximum: number; currency: string; fixedPercent?: number | null; variablePercent?: number | null }
  teamSize: string
  travelRequirement: string
  workingDaysHours: string
  qualifications: string[]
  skills: string[]
  mustHaveSkills: string[]
  preferredSkills: string[]
  responsibilities: string[]
  criticalRequirements: string[]
  interviewProcess: string[]
  targetJoiningDate: string
  paymentTermsDays: number
  exclusivity: boolean
  assignedRecruiters: MandateUserRef[]
  recruitmentFee: number
  feeType: MandateFeeType
  replacementPeriodDays: number
  priority: MandatePriority
  priorityLabel: string
  status: MandateStatus
  statusLabel: string
  jobId: string
  jobStatus: string
  published: boolean
  isPublic: boolean
  publishedAt: string | null
  createdBy: MandateUserRef | null
  createdAt: string
  updatedAt: string
}

export type MandateListQuery = {
  search?: string
  status?: MandateStatus
  priority?: MandatePriority
  clientId?: string
  agreementId?: string
  recruiterId?: string
  page?: number
  limit?: number
}

export type PublicCareerJob = {
  id: string
  position: string
  department: string
  companyName: string
  location: string
  workMode: string
  workModeLabel: string
  employmentType: string
  vacancies: number
  experience: { minimum: number; maximum: number }
  salary: { minimum: number; maximum: number; currency: string }
  skills: string[]
  qualifications: string[]
  responsibilities: string[]
  criticalRequirements: string[]
  interviewProcess: string[]
  postedAt: string
  postedLabel: string
}

export type PublicCareerListQuery = {
  search?: string
  location?: string
  employmentType?: string
  workMode?: string
  page?: number
  limit?: number
}

export type PublicCareerApplyInput = {
  firstName: string
  lastName: string
  email: string
  phone: string
  currentCompany?: string
  currentDesignation?: string
  totalExperience?: number
  relevantExperience?: number
  currentCTC?: number
  expectedCTC?: number
  noticePeriod?: string
  currentLocation?: string
  preferredLocations?: string[]
  skills?: string[]
  qualifications?: string[]
  linkedInUrl?: string
  notes?: string
  consent: true
}

export type JobApplicationStatus =
  | "APPLIED"
  | "RESUME_SCREENING"
  | "AI_INTERVIEW_PENDING"
  | "AI_INTERVIEW_COMPLETED"
  | "AI_INTERVIEW_PASSED"
  | "AI_INTERVIEW_FAILED"
  | "UNDER_REVIEW"
  | "SHORTLISTED"
  | "REJECTED"
  | "WITHDRAWN"

export type JobApplication = {
  id: string
  organizationId: string
  mandateId: string
  candidateId: string
  applicationNumber: string
  source: string
  status: JobApplicationStatus
  statusLabel: string
  notes: string
  appliedAt: string
  appliedLabel: string
  candidate: {
    id: string
    name: string
    email: string
    phone: string
    candidateNumber: string
    source: string
    status: string
  } | null
  mandate: {
    id: string
    mandateNumber: string
    position: string
    status: string
    location: string
  } | null
  createdAt: string
  updatedAt: string
}

export type JobApplicationListQuery = {
  search?: string
  mandateId?: string
  status?: JobApplicationStatus
  page?: number
  limit?: number
}

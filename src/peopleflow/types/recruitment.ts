export type JobStatus = "open" | "paused" | "closed"

export type ApplicationStage =
  | "applied"
  | "screening"
  | "interview"
  | "technical"
  | "hr_round"
  | "hired"
  | "rejected"

export type RecruitmentJob = {
  id: string
  organizationId: string
  mandateId: string | null
  title: string
  departmentId: string | null
  department: { id: string; name: string; code: string } | null
  departmentName: string
  location: string
  employmentType: string
  description: string
  workMode: string
  skills: string[]
  experienceMinimum: number
  experienceMaximum: number
  vacancies: number
  status: JobStatus
  createdAt: string
  updatedAt: string
}

export type RecruitmentCandidate = {
  id: string
  organizationId: string
  name: string
  initials: string
  email: string
  phone: string
  resume: string
  resumeFileName: string
  experience: number
  skills: string[]
  createdAt: string
  updatedAt: string
}

export type RecruitmentApplication = {
  id: string
  organizationId: string
  jobId: string
  candidateId: string
  job: RecruitmentJob | null
  candidate: RecruitmentCandidate | null
  stage: ApplicationStage
  stageLabel: string
  appliedDate: string
  appliedLabel: string
  notes: string
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export type RecruitmentColumn = {
  stage: Exclude<ApplicationStage, "rejected">
  label: string
  items: RecruitmentApplication[]
}

export type RecruitmentBoard = {
  jobs: RecruitmentJob[]
  columns: RecruitmentColumn[]
  rejected: RecruitmentApplication[]
  summary: {
    openJobs: number
    inPipeline: number
    hired: number
    rejected: number
  }
  stages: { stage: ApplicationStage; label: string }[]
}

export type JobWriteInput = {
  title: string
  departmentId?: string
  location?: string
  employmentType: string
  description?: string
  status?: JobStatus
}

export type ApplyInput = {
  jobId: string
  candidateId?: string
  name?: string
  email?: string
  phone?: string
  resume?: string
  experience?: number
  skills?: string[]
  notes?: string
}

export type BoardQuery = {
  jobId?: string
  search?: string
}

import type {
  AiInterviewMode,
  AiInterviewResult,
  AiInterviewStatus,
} from "@hr/constants/ai-interviews"

export type ResumeAnalysis = {
  candidateName: string
  skills: string[]
  experience: string[]
  projects: string[]
  education: string[]
  technologies: string[]
  strengths: string[]
  missingSkills: string[]
  jobMatchScore: number
}

export type AiInterviewQuestion = {
  id: string
  order: number
  question: string
  category: string
  difficulty: string
  candidateAnswer?: string
  score?: number | null
  feedback?: string
  evaluation?: {
    technicalAccuracy?: number
    communication?: number
    problemSolving?: number
    relevance?: number
  }
  submittedAt?: string
}

export type AiInterviewEvaluation = {
  technicalScore: number
  communicationScore: number
  problemSolvingScore: number
  relevanceScore: number
  finalScore: number
  result: AiInterviewResult
  overallFeedback: string
  strengths: string[]
  weaknesses: string[]
  recommendation: string
}

export type AiInterviewCandidateRef = {
  id: string
  name: string
  email: string
  candidateNumber: string
}

export type AiInterview = {
  id: string
  organizationId: string
  applicationId: string
  applicationType: string
  candidateId: string
  candidate: AiInterviewCandidateRef | null
  jobId: string
  jobType: string
  jobTitle: string
  companyName: string
  status: AiInterviewStatus
  statusLabel: string
  result: AiInterviewResult
  resultLabel: string
  overriddenResult: string
  overrideReason: string
  finalScore: number | null
  passingScoreUsed: number
  resumeAnalysis: ResumeAnalysis
  startedAt: string
  completedAt: string
  expiresAt: string
  invitationSentAt: string
  interviewLink: string
  questions: AiInterviewQuestion[]
  evaluation: AiInterviewEvaluation | null
  createdAt: string
  updatedAt: string
}

export type AiInterviewSession = {
  interview: AiInterview
  currentQuestionOrder: number | null
  totalQuestions: number
  isCompleted: boolean
  interviewMode: AiInterviewMode
}

export type AiInterviewListQuery = {
  search?: string
  status?: AiInterviewStatus
  result?: AiInterviewResult
  candidateId?: string
  jobId?: string
  page?: number
  limit?: number
  sortBy?: "createdAt" | "finalScore" | "status"
  sortOrder?: "asc" | "desc"
  sort?: "createdAt" | "finalScore" | "status"
  order?: "asc" | "desc"
}

export type AiInterviewConfig = {
  passingScore: number
  interviewExpiryHours: number
  autoTriggerOnApply: boolean
  interviewMode: AiInterviewMode
}

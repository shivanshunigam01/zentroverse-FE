export type DocumentType =
  | "resume"
  | "offer_letter"
  | "id_proof"
  | "education"
  | "experience"
  | "other"

export type DocumentStatus = "active" | "expiring" | "expired"

export type DocumentEmployee = {
  id: string
  name: string
  initials: string
  profileImage: string
  employeeCode: string
  department: string | null
}

export type EmployeeDocument = {
  id: string
  organizationId: string
  employeeId: string
  employee: DocumentEmployee | null
  name: string
  type: DocumentType
  fileSize: number
  mimeType: string
  expiryDate: string | null
  expiryLabel: string | null
  status: DocumentStatus
  uploadedAt: string
  createdAt: string
  timezone: string
}

export type DocumentListQuery = {
  search?: string
  employeeId?: string
  type?: DocumentType
  status?: DocumentStatus
  page?: number
  limit?: number
}

export type DocumentList = {
  timezone: string
  today: string
  items: EmployeeDocument[]
  summary: {
    total: number
    expiring: number
    expired: number
    active: number
  }
  page: number
  limit: number
  total: number
  totalPages: number
}

export type DocumentFileAccess = {
  url: string
  expiresAt: string
}

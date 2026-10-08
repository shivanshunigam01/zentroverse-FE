import type { AuditAction, AuditModule } from "@hr/constants/audit"

export type AuditUserRef = {
  id: string
  name: string
  email: string
  role: string
}

export type AuditLog = {
  id: string
  organizationId: string
  userId: string
  user: AuditUserRef | null
  module: AuditModule
  moduleLabel: string
  action: AuditAction
  actionLabel: string
  recordId: string
  previousData: unknown
  newData: unknown
  ipAddress: string
  createdAt: string
}

export type AuditListQuery = {
  search?: string
  module?: AuditModule
  action?: AuditAction
  userId?: string
  recordId?: string
  page?: number
  limit?: number
}

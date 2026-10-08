import type { Permission } from "@hr/constants/permissions"

export type UserRole = "SUPER_ADMIN" | "HR_ADMIN" | "MANAGER" | "EMPLOYEE"

export type PublicUser = {
  id: string
  organizationId: string
  organizationName: string | null
  employeeId: string | null
  name: string
  email: string
  profileImage?: string | null
  role: UserRole
  permissions?: Permission[]
  isActive: boolean
  lastLogin: string | null
  createdAt: string
  updatedAt: string
}

export type AuthSession = {
  accessToken: string
  refreshToken?: string | null
  expiresAt?: string
  user: PublicUser
}

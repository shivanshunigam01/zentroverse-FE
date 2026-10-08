import type {
  EmergencyRelationship,
  EmploymentStatus,
  EmploymentType,
  Gender,
  WorkLocation,
} from "@hr/constants/employees"
import type { UserRole } from "@hr/types/auth"

export type EmployeeAddress = {
  line1: string
  line2: string
  city: string
  state: string
  postalCode: string
  country: string
}

export type Employee = {
  id: string
  organizationId: string
  userId: string
  employeeCode: string
  firstName: string
  lastName: string
  fullName: string
  profileImage: string
  phone: string
  dateOfBirth: string | null
  gender: Gender | null
  address: EmployeeAddress
  departmentId: string | null
  department: { id: string; name: string; code: string } | null
  designationId: string | null
  designation: { id: string; title: string } | null
  managerId: string | null
  manager: {
    id: string
    firstName: string
    lastName: string
    employeeCode: string
    fullName: string
  } | null
  joiningDate: string | null
  employmentType: EmploymentType
  employmentStatus: EmploymentStatus
  workLocation: WorkLocation
  emergencyContact: {
    name: string
    relationship: EmergencyRelationship | null
    phone: string
  }
  user: {
    id: string
    name: string
    email: string
    role: UserRole
    isActive: boolean
  } | null
  createdAt: string
  updatedAt: string
}

export type EmployeeListQuery = {
  search?: string
  departmentId?: string
  employmentStatus?: EmploymentStatus
  page?: number
  limit?: number
}

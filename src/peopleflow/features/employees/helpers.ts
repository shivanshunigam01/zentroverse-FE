import type { EmploymentStatus } from "@hr/constants/employees"
import { EMPLOYMENT_STATUS_LABELS } from "@hr/constants/employees"
import type { Employee } from "@hr/types/employees"

export function statusTone(status: EmploymentStatus) {
  if (status === "active") return "success" as const
  if (status === "on_leave") return "warning" as const
  if (status === "terminated") return "danger" as const
  return "muted" as const
}

export function statusLabel(status: string) {
  return EMPLOYMENT_STATUS_LABELS[status as EmploymentStatus] ?? status
}

export function emptyToNull(value: string) {
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

export function toEmployeePayload(values: {
  firstName: string
  lastName: string
  email: string
  role: string
  profileImage: string
  phone: string
  dateOfBirth: string
  gender: string
  address: Employee["address"]
  departmentId: string
  designationId: string
  managerId: string
  joiningDate: string
  employmentType: string
  employmentStatus: string
  workLocation: string
  emergencyName: string
  emergencyRelationship: string
  emergencyPhone: string
  password?: string
}) {
  return {
    firstName: values.firstName,
    lastName: values.lastName,
    email: values.email,
    role: values.role,
    profileImage: values.profileImage,
    phone: values.phone,
    dateOfBirth: emptyToNull(values.dateOfBirth),
    gender: emptyToNull(values.gender),
    address: values.address,
    departmentId: emptyToNull(values.departmentId),
    designationId: emptyToNull(values.designationId),
    managerId: emptyToNull(values.managerId),
    joiningDate: emptyToNull(values.joiningDate),
    employmentType: values.employmentType,
    employmentStatus: values.employmentStatus,
    workLocation: values.workLocation,
    emergencyContact: {
      name: values.emergencyName,
      relationship: emptyToNull(values.emergencyRelationship),
      phone: values.emergencyPhone,
    },
    ...(values.password ? { password: values.password } : {}),
  }
}

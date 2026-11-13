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

type EmployeeFormPayloadValues = Partial<{
  firstName: string
  lastName: string
  email: string
  role: string
  profileImage: string
  phone: string
  dateOfBirth: string
  gender: string
  address: Partial<Employee["address"]>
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
  password: string
}>

export function toEmployeePayload(values: EmployeeFormPayloadValues, allowNullDates = false) {
  const optionalDate = (value: string) => value || (allowNullDates ? null : undefined)
  const address = {
    line1: values.address?.line1 ?? "",
    line2: values.address?.line2 ?? "",
    city: values.address?.city ?? "",
    state: values.address?.state ?? "",
    postalCode: values.address?.postalCode ?? "",
    country: values.address?.country ?? "",
  }

  return {
    firstName: values.firstName ?? "",
    lastName: values.lastName ?? "",
    email: values.email ?? "",
    role: values.role ?? "EMPLOYEE",
    profileImage: values.profileImage ?? "",
    phone: values.phone ?? "",
    dateOfBirth: optionalDate(values.dateOfBirth ?? ""),
    gender: emptyToNull(values.gender ?? ""),
    address,
    departmentId: emptyToNull(values.departmentId ?? ""),
    designationId: emptyToNull(values.designationId ?? ""),
    managerId: emptyToNull(values.managerId ?? ""),
    joiningDate: optionalDate(values.joiningDate ?? ""),
    employmentType: values.employmentType ?? "full_time",
    employmentStatus: values.employmentStatus ?? "active",
    workLocation: values.workLocation ?? "office",
    emergencyContact: {
      name: values.emergencyName ?? "",
      relationship: emptyToNull(values.emergencyRelationship ?? ""),
      phone: values.emergencyPhone ?? "",
    },
    ...(values.password ? { password: values.password } : {}),
  }
}

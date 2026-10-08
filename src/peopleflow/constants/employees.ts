export const GENDERS = ["male", "female", "non_binary", "prefer_not_to_say"] as const

export type Gender = (typeof GENDERS)[number]

export const GENDER_LABELS: Record<Gender, string> = {
  male: "Male",
  female: "Female",
  non_binary: "Non-binary",
  prefer_not_to_say: "Prefer not to say",
}

export const EMPLOYMENT_TYPES = ["full_time", "part_time", "contract", "intern"] as const

export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number]

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  full_time: "Full time",
  part_time: "Part time",
  contract: "Contract",
  intern: "Intern",
}

export const EMPLOYMENT_STATUSES = ["active", "inactive", "on_leave", "terminated"] as const

export type EmploymentStatus = (typeof EMPLOYMENT_STATUSES)[number]

export const EMPLOYMENT_STATUS_LABELS: Record<EmploymentStatus, string> = {
  active: "Active",
  inactive: "Inactive",
  on_leave: "On leave",
  terminated: "Terminated",
}

export const WORK_LOCATIONS = ["office", "remote", "hybrid"] as const

export type WorkLocation = (typeof WORK_LOCATIONS)[number]

export const WORK_LOCATION_LABELS: Record<WorkLocation, string> = {
  office: "Office",
  remote: "Remote",
  hybrid: "Hybrid",
}

export const EMERGENCY_RELATIONSHIPS = [
  "spouse",
  "parent",
  "sibling",
  "child",
  "friend",
  "other",
] as const

export type EmergencyRelationship = (typeof EMERGENCY_RELATIONSHIPS)[number]

export const EMERGENCY_RELATIONSHIP_LABELS: Record<EmergencyRelationship, string> = {
  spouse: "Spouse",
  parent: "Parent",
  sibling: "Sibling",
  child: "Child",
  friend: "Friend",
  other: "Other",
}

export const EMPLOYABLE_ROLES = ["HR_ADMIN", "MANAGER", "EMPLOYEE"] as const

export type OrganizationMember = {
  id: string
  name: string
  email: string
  role: string
}

export type OrganizationAddress = {
  line1: string
  line2: string
  city: string
  state: string
  postalCode: string
  country: string
}

export type Organization = {
  id: string
  name: string
  slug: string
  logo: string
  industry: string
  companySize: string | null
  email: string
  phone: string
  address: OrganizationAddress
  timezone: string
  workingDays: string[]
  workingHours: {
    start: string
    end: string
  }
  settings: {
    dateFormat: string
    weekStartsOn: string
  }
  createdAt: string
  updatedAt: string
}

export type Department = {
  id: string
  organizationId: string
  name: string
  code: string
  description: string
  headId: string | null
  head: { id: string; name: string; email: string } | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type Designation = {
  id: string
  organizationId: string
  title: string
  departmentId: string
  department: { id: string; name: string; code: string } | null
  description: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type Paginated<T> = {
  items: T[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export type ListQuery = {
  search?: string
  isActive?: "true" | "false"
  departmentId?: string
  page?: number
  limit?: number
}

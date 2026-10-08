export type LeaveRequestStatus = "pending" | "approved" | "rejected" | "cancelled"

export type LeaveEmployee = {
  id: string
  name: string
  initials: string
  profileImage: string
  employeeCode: string
  department: string | null
}

export type LeaveType = {
  id: string
  organizationId: string
  name: string
  code: string
  maxDays: number
  isPaid: boolean
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type LeaveBalance = {
  id: string
  leaveType: {
    id: string
    name: string
    code: string
    isPaid: boolean
    maxDays: number
  }
  year: number
  total: number
  used: number
  remaining: number
  pending: number
  available: number
}

export type LeaveBalances = {
  year: number
  employee: LeaveEmployee
  items: LeaveBalance[]
}

export type LeaveRequest = {
  id: string
  organizationId: string
  employeeId: string
  employee: LeaveEmployee | null
  leaveTypeId: string
  leaveType: { id: string; name: string; code: string; isPaid: boolean } | null
  startDate: string
  endDate: string
  range: string
  totalDays: number
  reason: string
  attachment: string
  status: LeaveRequestStatus
  approvedBy: { id: string; name: string } | null
  approvalComment: string
  createdAt: string
  updatedAt: string
  timezone: string
}

export type LeaveList = {
  timezone: string
  items: LeaveRequest[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export type LeaveListQuery = {
  search?: string
  employeeId?: string
  leaveTypeId?: string
  status?: LeaveRequestStatus
  from?: string
  to?: string
  page?: number
  limit?: number
}

export type LeavePreview = {
  timezone: string
  startDate: string
  endDate: string
  totalDays: number
  range: string
}

export type LeaveCalendarItem = {
  id: string
  name: string
  status: LeaveRequestStatus
  type: string
  isMine: boolean
}

export type LeaveCalendarDay = {
  date: string
  isToday: boolean
  isWorkingDay: boolean
  holiday: string | null
  items: LeaveCalendarItem[]
}

export type LeaveCalendar = {
  month: string
  timezone: string
  weekStartsOn: string
  today: string
  days: LeaveCalendarDay[]
}

export type ApplyLeaveInput = {
  leaveTypeId: string
  startDate: string
  endDate: string
  reason: string
  attachment?: string
}

export type CreateLeaveTypeInput = {
  name: string
  code: string
  maxDays: number
  isPaid?: boolean
  isActive?: boolean
}

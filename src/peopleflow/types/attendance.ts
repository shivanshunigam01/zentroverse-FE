export type AttendanceStatus =
  | "present"
  | "absent"
  | "late"
  | "half_day"
  | "wfh"
  | "holiday"
  | "leave"
  | "rest"

export type AttendanceSessionStatus =
  | "not_started"
  | "working"
  | "on_break"
  | "checked_out"
  | "on_leave"
  | "holiday"

export type AttendanceEmployee = {
  id: string
  name: string
  initials: string
  profileImage: string
  employeeCode: string
  department: string | null
  workLocation: string
}

export type AttendanceRecord = {
  id: string
  organizationId: string
  employeeId: string
  employee: AttendanceEmployee | null
  date: string
  checkIn: string | null
  checkOut: string | null
  checkInLabel: string | null
  checkOutLabel: string | null
  breakStartedAt: string | null
  breakMinutes: number
  workingMinutes: number
  overtimeMinutes: number
  status: AttendanceStatus
  notes: string
  source: string
  createdAt: string
  updatedAt: string
}

export type WorkdayToday = {
  generatedAt: string
  timezone: string
  today: string
  now: string
  workingDays: string[]
  workingHours: { start: string; end: string }
  weekStartsOn: string
  expectedMinutes: number
  expectedCheckoutAt: string
  expectedCheckoutLabel: string
  holiday: { id: string; name: string } | null
  onLeave: boolean
  sessionStatus: AttendanceSessionStatus
  employee: AttendanceEmployee | null
  attendance: AttendanceRecord | null
}

export type CalendarDay = {
  date: string
  isToday: boolean
  isWorkingDay: boolean
  status: AttendanceStatus | null
  holiday: string | null
  workingMinutes: number
  checkIn: string | null
  checkOut: string | null
}

export type AttendanceCalendar = {
  month: string
  timezone: string
  weekStartsOn: string
  today: string
  employee: AttendanceEmployee
  days: CalendarDay[]
}

export type DailyOverview = {
  date: string
  timezone: string
  workingHours: { start: string; end: string }
  isWorkingDay: boolean
  holiday: string | null
  summary: {
    expected: number
    present: number
    late: number
    absent: number
    wfh: number
    leave: number
    holiday: number
    halfDay: number
  }
  items: {
    employee: AttendanceEmployee
    status: AttendanceStatus
    attendance: AttendanceRecord | null
  }[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export type MonthlyReport = {
  month: string
  timezone: string
  expectedDays: number
  items: {
    employee: AttendanceEmployee
    expectedDays: number
    present: number
    late: number
    halfDay: number
    wfh: number
    leave: number
    holiday: number
    absent: number
    workingMinutes: number
    overtimeMinutes: number
  }[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export type AttendanceListQuery = {
  search?: string
  employeeId?: string
  departmentId?: string
  status?: AttendanceStatus
  from?: string
  to?: string
  page?: number
  limit?: number
}

export type AttendanceList = {
  timezone: string
  items: AttendanceRecord[]
  page: number
  limit: number
  total: number
  totalPages: number
}

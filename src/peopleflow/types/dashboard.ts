export type DashboardPerson = {
  id: string
  name: string
  initials: string
  profileImage?: string
}

export type DashboardLeavePerson = DashboardPerson & {
  department: string
  type: string
}

export type DashboardPendingRequest = DashboardPerson & {
  detail: string
}

export type DashboardUpcomingLeave = DashboardPerson & {
  department: string
  type: string
  range: string
  starts: string
}

export type DashboardActivity = {
  id: string
  title: string
  detail: string
  time: string
  tone: "warning" | "brand" | "success" | "default" | "muted"
  createdAt: string
}

export type DashboardHoliday = {
  id: string
  name: string
  date: string
  when: string
  region: string
}

export type DashboardBirthday = DashboardPerson & {
  date: string
  turning: number
  when: string
}

export type DashboardSummary = {
  generatedAt: string
  timezone: string
  totals: {
    employees: number
    presentToday: number
    expectedToday: number
    presentPercent: number
    onLeaveToday: number
    pendingLeaveRequests: number
    growthPercent: number
    growthLabel: string
  }
  employeeGrowth: { month: string; count: number }[]
  attendanceTrend: { label: string; date: string; present: number; leave: number }[]
  departmentDistribution: { id: string; name: string; count: number }[]
  recentHires: DashboardPerson[]
  onLeave: DashboardLeavePerson[]
  pendingRequests: DashboardPendingRequest[]
  upcomingLeaves: DashboardUpcomingLeave[]
  activities: DashboardActivity[]
  upcomingHolidays: DashboardHoliday[]
  upcomingBirthdays: DashboardBirthday[]
}

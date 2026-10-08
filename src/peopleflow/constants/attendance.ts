import type { AttendanceSessionStatus, AttendanceStatus } from "@hr/types/attendance"

export const ATTENDANCE_STATUSES = [
  "present",
  "late",
  "half_day",
  "wfh",
  "absent",
  "leave",
  "holiday",
] as const satisfies readonly AttendanceStatus[]

export const ATTENDANCE_STATUS_LABELS: Record<AttendanceStatus, string> = {
  present: "Present",
  absent: "Absent",
  late: "Late",
  half_day: "Half day",
  wfh: "WFH",
  holiday: "Holiday",
  leave: "Leave",
  rest: "Off",
}

export const SESSION_STATUS_LABELS: Record<AttendanceSessionStatus, string> = {
  not_started: "Not started",
  working: "Working",
  on_break: "On break",
  checked_out: "Done for today",
  on_leave: "On leave",
  holiday: "Holiday",
}

export const WEEKDAY_LABELS_MON = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
export const WEEKDAY_LABELS_SUN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

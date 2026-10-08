import { ATTENDANCE_STATUS_LABELS } from "@hr/constants/attendance"
import type { AttendanceRecord, AttendanceStatus } from "@hr/types/attendance"

export function statusTone(status: AttendanceStatus) {
  if (status === "present" || status === "wfh") return "success" as const
  if (status === "late" || status === "half_day") return "warning" as const
  if (status === "absent") return "danger" as const
  if (status === "leave") return "brand" as const
  return "muted" as const
}

export function statusLabel(status: AttendanceStatus) {
  return ATTENDANCE_STATUS_LABELS[status] ?? status
}

export function formatDuration(total: number) {
  const safe = Math.max(0, Math.round(total))
  const hours = Math.floor(safe / 60)
  const minutes = safe % 60
  if (hours <= 0) return `${minutes}m`
  if (minutes === 0) return `${hours}h`
  return `${hours}h ${minutes}m`
}

export function clockParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date)
  const map = Object.fromEntries(
    parts.filter((part) => part.type !== "literal").map((part) => [part.type, part.value])
  )

  return {
    weekday: map.weekday ?? "",
    day: map.day ?? "",
    month: map.month ?? "",
    hour: map.hour ?? "00",
    minute: map.minute ?? "00",
    second: map.second ?? "00",
  }
}

export function liveMinutes(record: AttendanceRecord | null, now: Date, expectedMinutes: number) {
  if (!record?.checkIn) {
    return { workingMinutes: 0, breakMinutes: record?.breakMinutes ?? 0, overtimeMinutes: 0 }
  }

  const completed = record.breakMinutes
  const openBreak =
    record.breakStartedAt && !record.checkOut
      ? Math.max(0, Math.round((now.getTime() - new Date(record.breakStartedAt).getTime()) / 60_000))
      : 0
  const breakMinutes = record.checkOut ? completed : completed + openBreak
  const end = record.checkOut ? new Date(record.checkOut) : now
  const gross = Math.max(0, Math.round((end.getTime() - new Date(record.checkIn).getTime()) / 60_000))
  const workingMinutes = Math.max(0, gross - breakMinutes)

  return {
    workingMinutes,
    breakMinutes,
    overtimeMinutes: Math.max(0, workingMinutes - expectedMinutes),
  }
}

export function weekdayOffset(dateKey: string, weekStartsOn: string) {
  const day = new Date(`${dateKey}T00:00:00.000Z`).getUTCDay()
  if (weekStartsOn === "monday") {
    return (day + 6) % 7
  }
  return day
}

export function monthLabel(month: string) {
  const [year = 2026, monthNumber = 1] = month.split("-").map(Number)
  return new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, (monthNumber ?? 1) - 1, 1)))
}

export function shiftMonth(month: string, delta: number) {
  const [year, monthNumber] = month.split("-").map(Number)
  const date = new Date(Date.UTC(year ?? 2026, (monthNumber ?? 1) - 1 + delta, 1))
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`
}

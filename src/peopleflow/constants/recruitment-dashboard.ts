export function defaultRecruitmentDashboardRange(timeZone = "Asia/Kolkata") {
  const to = new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date())
  const fromDate = new Date(`${to}T00:00:00.000Z`)
  fromDate.setUTCDate(fromDate.getUTCDate() - 90)
  return { from: fromDate.toISOString().slice(0, 10), to }
}

export function formatDashboardPercent(value: number | null) {
  if (value === null || Number.isNaN(value)) return "—"
  return `${value}%`
}

export function formatDashboardDays(value: number | null) {
  if (value === null || Number.isNaN(value)) return "—"
  return `${value} days`
}

export function formatDashboardMoney(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value)
}

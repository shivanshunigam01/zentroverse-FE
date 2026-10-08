function resolveSiteUrl() {
  const value = (import.meta.env.VITE_HR_APP_URL || (typeof window !== "undefined" ? window.location.origin : "http://localhost:8080")).trim() || "http://localhost:8080"

  try {
    return new URL(value).origin
  } catch {
    return "http://localhost:3000"
  }
}

export const appConfig = {
  name: "Zentroverse",
  tagline: "For Zentroverse employees and management.",
  description:
    "Attendance, leave, payroll, and people tools for the Zentroverse team. Access depends on your role.",
  url: resolveSiteUrl(),
} as const

export const allowPublicRegister = false

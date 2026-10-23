function resolveSiteUrl() {
  const value =
    (import.meta.env.VITE_HR_APP_URL as string | undefined)?.trim() ||
    (typeof window !== "undefined" ? window.location.origin : "http://localhost:8080")

  try {
    return new URL(value).origin
  } catch {
    return "http://localhost:8080"
  }
}

export const appConfig = {
  name: "PeopleFlow",
  tagline: "Human resources, made calm.",
  description:
    "People, attendance, leave, payroll, and talent in one workspace for growing teams.",
  url: resolveSiteUrl(),
} as const

export const allowPublicRegister = import.meta.env.VITE_HR_ALLOW_REGISTER !== "false"

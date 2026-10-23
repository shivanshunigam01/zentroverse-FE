function resolveSiteUrl() {
  const value = process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000"

  try {
    return new URL(value).origin
  } catch {
    return "http://localhost:3000"
  }
}

export const appConfig = {
  name: "PeopleFlow",
  tagline: "Human resources, made calm.",
  description:
    "People, attendance, leave, payroll, and talent in one workspace for growing teams.",
  url: resolveSiteUrl(),
} as const

export const allowPublicRegister = process.env.NEXT_PUBLIC_ALLOW_REGISTER !== "false"

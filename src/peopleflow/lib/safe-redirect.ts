import { paths } from "@hr/constants/paths"

export function safeRedirectPath(value: string | null | undefined, fallback = paths.dashboard) {
  if (!value) {
    return fallback
  }

  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return fallback
  }

  return value
}

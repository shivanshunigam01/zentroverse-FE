import type { PublicUser } from "@hr/types/auth"

export const AUTH_STORAGE_KEY = "peopleflow-auth"

export type StoredAuth = {
  accessToken: string
  refreshToken: string | null
  user: PublicUser
}

export function getJwtExpiryMs(token: string): number | null {
  try {
    const segment = token.split(".")[1]
    if (!segment) {
      return null
    }

    const base64 = segment.replace(/-/g, "+").replace(/_/g, "/")
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=")
    const payload = JSON.parse(atob(padded)) as { exp?: number }

    return typeof payload.exp === "number" ? payload.exp * 1000 : null
  } catch {
    return null
  }
}

export function isJwtExpired(token: string, skewMs = 8_000): boolean {
  const expiry = getJwtExpiryMs(token)
  if (expiry == null) {
    return true
  }

  return expiry <= Date.now() + skewMs
}

function asStoredAuth(value: unknown): StoredAuth | null {
  if (!value || typeof value !== "object") {
    return null
  }

  const candidate =
    "state" in value && value.state && typeof value.state === "object"
      ? (value.state as Record<string, unknown>)
      : (value as Record<string, unknown>)

  const accessToken = candidate.accessToken
  const user = candidate.user
  const refreshToken = candidate.refreshToken

  if (typeof accessToken !== "string" || !accessToken || !user || typeof user !== "object") {
    return null
  }

  return {
    accessToken,
    refreshToken: typeof refreshToken === "string" && refreshToken ? refreshToken : null,
    user: user as PublicUser,
  }
}

export function readStoredAuth(): StoredAuth | null {
  if (typeof window === "undefined") {
    return null
  }

  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) {
      return null
    }

    return asStoredAuth(JSON.parse(raw))
  } catch {
    return null
  }
}

export function writeStoredAuth(session: StoredAuth) {
  if (typeof window === "undefined") {
    return
  }

  window.localStorage.setItem(
    AUTH_STORAGE_KEY,
    JSON.stringify({
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
      user: session.user,
    })
  )
}

export function clearStoredAuth() {
  if (typeof window === "undefined") {
    return
  }

  window.localStorage.removeItem(AUTH_STORAGE_KEY)
}

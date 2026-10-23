import type { AuthSession } from "@hr/types/auth"
import { useAuthStore } from "@hr/store/auth-store"

/** Production HR API — same host as site admin (`src/config/api.ts`). */
const PRODUCTION_HR_API_BASE = "https://backend.zentrosure.com/api/v1"

const envHrBase = (import.meta.env.VITE_HR_API_URL as string | undefined)?.trim() ?? ""

/** Dev: Vite proxy `/api/v1` → :8787. Production: always backend.zentrosure.com. */
const API_BASE_URL = import.meta.env.PROD
  ? (envHrBase || PRODUCTION_HR_API_BASE).replace(/\/$/, "")
  : (envHrBase || "/api/v1").replace(/\/$/, "")

type ApiEnvelope<T> = {
  success: boolean
  message: string
  data?: T
  errors?: unknown
}

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown
  skipAuth?: boolean
  skipRefresh?: boolean
}

export class ApiError extends Error {
  readonly status: number
  readonly errors?: unknown

  constructor(message: string, status: number, errors?: unknown) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.errors = errors
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

type ZodFlattenErrors = {
  formErrors?: unknown
  fieldErrors?: Record<string, unknown>
}

function isZodFlatten(value: unknown): value is ZodFlattenErrors {
  return typeof value === "object" && value !== null && ("formErrors" in value || "fieldErrors" in value)
}

export function getValidationMessages(errors: unknown): string[] {
  if (!isZodFlatten(errors)) {
    return []
  }

  const messages: string[] = []

  if (Array.isArray(errors.formErrors)) {
    for (const item of errors.formErrors) {
      if (typeof item === "string" && item) {
        messages.push(item)
      }
    }
  }

  if (errors.fieldErrors && typeof errors.fieldErrors === "object") {
    for (const value of Object.values(errors.fieldErrors)) {
      if (!Array.isArray(value)) {
        continue
      }

      for (const item of value) {
        if (typeof item === "string" && item) {
          messages.push(item)
        }
      }
    }
  }

  return [...new Set(messages)]
}

export function getFieldErrors(errors: unknown): Record<string, string[]> {
  if (!isZodFlatten(errors) || !errors.fieldErrors || typeof errors.fieldErrors !== "object") {
    return {}
  }

  const mapped: Record<string, string[]> = {}

  for (const [key, value] of Object.entries(errors.fieldErrors)) {
    if (!Array.isArray(value)) {
      continue
    }

    const messages = value.filter((item): item is string => typeof item === "string" && Boolean(item))
    if (messages.length > 0) {
      mapped[key] = messages
    }
  }

  return mapped
}

export function getErrorMessage(error: unknown, fallback = "Something went wrong") {
  if (isApiError(error)) {
    const details = getValidationMessages(error.errors)
    if (details.length > 0) {
      return details.join(". ")
    }

    return error.message
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return fallback
}

let refreshPromise: Promise<string | null> | null = null

async function parseEnvelope<T>(response: Response): Promise<ApiEnvelope<T>> {
  const text = await response.text()

  if (!text) {
    return {
      success: response.ok,
      message: response.ok ? "Success" : "Request failed",
    }
  }

  try {
    return JSON.parse(text) as ApiEnvelope<T>
  } catch {
    return {
      success: false,
      message: "Received an invalid response from the server",
    }
  }
}

async function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const refreshToken = useAuthStore.getState().refreshToken
        const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(refreshToken ? { refreshToken } : {}),
        })
        const payload = await parseEnvelope<AuthSession>(response)

        if (!response.ok || !payload.success || !payload.data?.accessToken) {
          if (response.status === 401) {
            useAuthStore.getState().clearSession()
          }
          return null
        }

        useAuthStore.getState().setSession({
          accessToken: payload.data.accessToken,
          refreshToken: payload.data.refreshToken,
          user: payload.data.user,
        })

        return payload.data.accessToken
      } catch {
        useAuthStore.getState().clearSession()
        return null
      } finally {
        refreshPromise = null
      }
    })()
  }

  return refreshPromise
}

export async function apiClient<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { body, headers, skipAuth, skipRefresh, ...rest } = options
  const token = skipAuth ? null : useAuthStore.getState().accessToken
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    credentials: "include",
    headers: {
      ...(body === undefined || isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : isFormData ? (body as FormData) : JSON.stringify(body),
  })

  if (response.status === 401 && !skipRefresh) {
    const nextToken = await refreshAccessToken()

    if (nextToken) {
      return apiClient<T>(path, { ...options, skipRefresh: true })
    }
  }

  const payload = await parseEnvelope<T>(response)

  if (!response.ok || payload.success === false) {
    throw new ApiError(
      payload.message || `Request failed with status ${response.status}`,
      response.status,
      payload.errors
    )
  }

  return payload.data as T
}

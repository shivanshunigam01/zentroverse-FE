import { apiClient } from "@hr/services/http"
import { useAuthStore } from "@hr/store/auth-store"
import type { AuthSession, PublicUser } from "@hr/types/auth"

type SessionResponse = AuthSession

type MeResponse = {
  user: PublicUser
}

export type RegisterPayload = {
  name: string
  email: string
  password: string
  organizationName: string
  employeeId?: string
}

export type LoginPayload = {
  email: string
  password: string
}

export async function registerRequest(body: RegisterPayload) {
  return apiClient<SessionResponse>("/auth/register", {
    method: "POST",
    body,
    skipAuth: true,
    skipRefresh: true,
  })
}

export async function loginRequest(body: LoginPayload) {
  return apiClient<SessionResponse>("/auth/login", {
    method: "POST",
    body,
    skipAuth: true,
    skipRefresh: true,
  })
}

export async function logoutRequest() {
  const refreshToken = useAuthStore.getState().refreshToken

  await apiClient<undefined>("/auth/logout", {
    method: "POST",
    body: refreshToken ? { refreshToken } : undefined,
    skipRefresh: true,
  })
}

export async function getCurrentUserRequest() {
  const data = await apiClient<MeResponse>("/auth/me")
  return data.user
}

export async function refreshSessionRequest() {
  const refreshToken = useAuthStore.getState().refreshToken

  return apiClient<AuthSession>("/auth/refresh", {
    method: "POST",
    body: refreshToken ? { refreshToken } : undefined,
    skipAuth: true,
    skipRefresh: true,
  })
}

export async function forgotPasswordRequest(email: string) {
  await apiClient<undefined>("/auth/forgot-password", {
    method: "POST",
    body: { email },
    skipAuth: true,
    skipRefresh: true,
  })
}

export async function resetPasswordRequest(body: { token: string; password: string }) {
  return apiClient<SessionResponse>("/auth/reset-password", {
    method: "POST",
    body,
    skipAuth: true,
    skipRefresh: true,
  })
}

export async function changePasswordRequest(body: {
  currentPassword: string
  newPassword: string
}) {
  return apiClient<SessionResponse>("/auth/change-password", {
    method: "PATCH",
    body,
  })
}

import { create } from "zustand"

import {
  clearStoredAuth,
  readStoredAuth,
  writeStoredAuth,
} from "@hr/lib/auth-storage"
import type { PublicUser } from "@hr/types/auth"

export type AuthStatus = "idle" | "loading" | "authenticated" | "unauthenticated"

type SessionInput = {
  user: PublicUser
  accessToken: string
  refreshToken?: string | null
}

type AuthState = {
  user: PublicUser | null
  accessToken: string | null
  refreshToken: string | null
  status: AuthStatus
  hydrateFromStorage: () => ReturnType<typeof readStoredAuth>
  setSession: (session: SessionInput) => void
  clearSession: () => void
  setStatus: (status: AuthStatus) => void
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  status: "idle",
  hydrateFromStorage: () => {
    const stored = readStoredAuth()

    if (!stored) {
      set({
        user: null,
        accessToken: null,
        refreshToken: null,
        status: "unauthenticated",
      })
      return null
    }

    set({
      user: stored.user,
      accessToken: stored.accessToken,
      refreshToken: stored.refreshToken,
      status: "loading",
    })

    return stored
  },
  setSession: ({ user, accessToken, refreshToken }) => {
    const nextRefresh = refreshToken === undefined ? get().refreshToken : refreshToken
    const session = {
      user,
      accessToken,
      refreshToken: nextRefresh,
    }

    writeStoredAuth(session)
    set({
      ...session,
      status: "authenticated",
    })
  },
  clearSession: () => {
    clearStoredAuth()
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      status: "unauthenticated",
    })
  },
  setStatus: (status) => set({ status }),
}))

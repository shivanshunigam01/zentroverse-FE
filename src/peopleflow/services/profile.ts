import { apiClient } from "@hr/services/http"
import type { PublicUser } from "@hr/types/auth"

export async function updateOwnProfile(body: Record<string, unknown>) {
  const data = await apiClient<{ user: PublicUser }>("/users/profile", {
    method: "PATCH",
    body,
  })
  return data.user
}

export async function uploadOwnAvatar(file: File) {
  const form = new FormData()
  form.append("file", file)
  const data = await apiClient<{ user: PublicUser }>("/users/profile/avatar", {
    method: "POST",
    body: form,
  })
  return data.user
}

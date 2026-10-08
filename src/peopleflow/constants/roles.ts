export const ROLE_LABELS = {
  SUPER_ADMIN: "Management",
  HR_ADMIN: "HR management",
  MANAGER: "Manager",
  EMPLOYEE: "Team",
} as const

export function formatRole(role: keyof typeof ROLE_LABELS | string) {
  if (role in ROLE_LABELS) {
    return ROLE_LABELS[role as keyof typeof ROLE_LABELS]
  }

  return role
}

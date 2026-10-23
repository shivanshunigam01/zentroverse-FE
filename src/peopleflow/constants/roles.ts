export const ROLE_LABELS = {
  SUPER_ADMIN: "Super admin",
  HR_ADMIN: "HR admin",
  MANAGER: "Manager",
  EMPLOYEE: "Employee",
} as const

export function formatRole(role: keyof typeof ROLE_LABELS | string) {
  if (role in ROLE_LABELS) {
    return ROLE_LABELS[role as keyof typeof ROLE_LABELS]
  }

  return role
}

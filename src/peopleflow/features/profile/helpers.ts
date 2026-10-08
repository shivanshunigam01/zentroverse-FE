import { z } from "zod"

export function splitDisplayName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) {
    return { firstName: "", lastName: "" }
  }
  if (parts.length === 1) {
    return { firstName: parts[0] ?? "", lastName: "" }
  }
  return { firstName: parts[0] ?? "", lastName: parts.slice(1).join(" ") }
}

export function formatProfileDate(value?: string | null) {
  if (!value) {
    return "—"
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date)
}

export function formatProfileDateTime(value?: string | null) {
  if (!value) {
    return "—"
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date)
}

const optionalText = z.string().trim().max(160).optional()

export const profileFormSchema = z.object({
  firstName: z.string().trim().min(1, "Enter a first name").max(80),
  lastName: z.string().trim().max(80),
  phone: z.string().trim().max(30),
  line1: optionalText,
  city: z.string().trim().max(80),
  state: z.string().trim().max(80),
  country: z.string().trim().max(80),
})

export type ProfileFormValues = z.infer<typeof profileFormSchema>

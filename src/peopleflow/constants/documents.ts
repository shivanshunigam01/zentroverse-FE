import type { DocumentStatus, DocumentType } from "@hr/types/documents"

export const DOCUMENT_TYPES = [
  "resume",
  "offer_letter",
  "id_proof",
  "education",
  "experience",
  "other",
] as const satisfies readonly DocumentType[]

export const DOCUMENT_STATUSES = ["active", "expiring", "expired"] as const satisfies readonly DocumentStatus[]

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  resume: "Resume",
  offer_letter: "Offer letter",
  id_proof: "ID proof",
  education: "Education",
  experience: "Experience",
  other: "Other",
}

export const DOCUMENT_STATUS_LABELS: Record<DocumentStatus, string> = {
  active: "Active",
  expiring: "Expiring soon",
  expired: "Expired",
}

export const DOCUMENT_MAX_BYTES = 10 * 1024 * 1024

export const DOCUMENT_ACCEPT =
  ".pdf,.jpg,.jpeg,.png,.webp,.gif,.doc,.docx,application/pdf,image/jpeg,image/png,image/webp,image/gif,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"

export function documentStatusTone(status: DocumentStatus) {
  if (status === "active") return "success" as const
  if (status === "expiring") return "warning" as const
  return "danger" as const
}

export function documentTypeTone(type: DocumentType) {
  if (type === "id_proof") return "warning" as const
  if (type === "offer_letter") return "brand" as const
  if (type === "resume") return "success" as const
  return "muted" as const
}

"use client"

import { DocumentsView } from "@hr/features/documents/documents-view"

export function DocumentProfilePanel({ employeeId }: { employeeId: string }) {
  return <DocumentsView employeeId={employeeId} />
}

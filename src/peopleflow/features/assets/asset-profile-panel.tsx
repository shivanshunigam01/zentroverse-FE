"use client"

import { AssetsInventory } from "@hr/features/assets/assets-view"

export function AssetProfilePanel({ employeeId }: { employeeId: string }) {
  return <AssetsInventory employeeId={employeeId} />
}

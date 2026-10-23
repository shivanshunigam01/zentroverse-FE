"use client"

import { useQuery } from "@tanstack/react-query"

import { LoadingState } from "@hr/components/shared/loading-state"
import { StatusBadge } from "@hr/components/shared/status-badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@hr/components/ui/dialog"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { assetKeys, getAssetHistory } from "@hr/services/assets"
import { getErrorMessage } from "@hr/services/http"
import type { InventoryAsset } from "@hr/types/assets"

export function AssetHistoryDialog({
  asset,
  open,
  onOpenChange,
}: {
  asset: InventoryAsset | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const query = useQuery({
    queryKey: assetKeys.history(asset?.id ?? ""),
    queryFn: () => getAssetHistory(asset!.id),
    enabled: open && Boolean(asset),
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>{asset?.name ?? "Asset"} history</DialogTitle>
          <DialogDescription>
            Every checkout stays on this record, including who assigned it.
          </DialogDescription>
        </DialogHeader>
        {query.isLoading ? <LoadingState label="Loading history" /> : null}
        {query.isError ? (
          <QueryErrorState
            title="Could not load history"
            message={getErrorMessage(query.error, "Unable to load assignment history")}
            onRetry={() => void query.refetch()}
          />
        ) : null}
        {query.data ? (
          query.data.items.length === 0 ? (
            <p className="py-6 text-sm text-muted-foreground">No assignments yet.</p>
          ) : (
            <ol className="space-y-3">
              {query.data.items.map((item) => (
                <li key={item.id} className="rounded-lg border px-3 py-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-medium">{item.employee?.name ?? "Unknown"}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.assignedLabel}
                        {item.returnedLabel ? ` – ${item.returnedLabel}` : " – present"}
                        {item.assignedBy ? ` · by ${item.assignedBy.name}` : ""}
                      </p>
                    </div>
                    <StatusBadge
                      label={item.status === "active" ? "Active" : "Returned"}
                      tone={item.status === "active" ? "brand" : "muted"}
                    />
                  </div>
                  {item.notes ? (
                    <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                      {item.notes}
                    </p>
                  ) : null}
                </li>
              ))}
            </ol>
          )
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

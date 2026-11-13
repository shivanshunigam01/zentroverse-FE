"use client"

import { MoreHorizontal } from "lucide-react"

import { Can } from "@hr/components/auth/can"
import { StatusBadge } from "@hr/components/shared/status-badge"
import { Avatar, AvatarFallback, AvatarImage } from "@hr/components/ui/avatar"
import { getDummyAvatarUrl } from "@hr/lib/dummy-avatar"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@hr/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@hr/components/ui/dropdown-menu"
import {
  ASSET_CATEGORY_LABELS,
  ASSET_CONDITION_LABELS,
  ASSET_STATUS_LABELS,
  assetConditionTone,
  assetStatusTone,
} from "@hr/constants/assets"
import { PERMISSIONS } from "@hr/constants/permissions"
import { ASSET_CATEGORY_ICONS, ASSET_CATEGORY_TINT } from "@hr/features/assets/helpers"
import { cn } from "@hr/lib/utils"
import type { InventoryAsset } from "@hr/types/assets"

export function AssetManageMenu({
  asset,
  onEdit,
  onAssign,
  onReturn,
  onDelete,
}: {
  asset: InventoryAsset
  onEdit?: (asset: InventoryAsset) => void
  onAssign?: (asset: InventoryAsset) => void
  onReturn?: (asset: InventoryAsset) => void
  onDelete?: (asset: InventoryAsset) => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
        <MoreHorizontal />
        <span className="sr-only">Asset actions</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => onEdit?.(asset)}>Edit</DropdownMenuItem>
        {asset.status === "available" ? (
          <DropdownMenuItem onClick={() => onAssign?.(asset)}>Assign</DropdownMenuItem>
        ) : null}
        {asset.status === "assigned" ? (
          <DropdownMenuItem onClick={() => onReturn?.(asset)}>Return</DropdownMenuItem>
        ) : null}
        <Can permission={PERMISSIONS.ASSETS_MANAGE}>
          {asset.status !== "assigned" ? (
            <DropdownMenuItem variant="destructive" onClick={() => onDelete?.(asset)}>
              Delete
            </DropdownMenuItem>
          ) : null}
        </Can>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function AssetCard({
  asset,
  canManage = false,
  onEdit,
  onAssign,
  onReturn,
  onHistory,
  onDelete,
}: {
  asset: InventoryAsset
  canManage?: boolean
  onEdit?: (asset: InventoryAsset) => void
  onAssign?: (asset: InventoryAsset) => void
  onReturn?: (asset: InventoryAsset) => void
  onHistory?: (asset: InventoryAsset) => void
  onDelete?: (asset: InventoryAsset) => void
}) {
  const Icon = ASSET_CATEGORY_ICONS[asset.category]
  const holder = asset.currentAssignment?.employee

  return (
    <Card size="sm" className="h-full">
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={cn(
              "flex size-11 shrink-0 items-center justify-center rounded-xl",
              ASSET_CATEGORY_TINT[asset.category]
            )}
          >
            <Icon className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-heading font-medium">{asset.name}</p>
            <p className="truncate text-xs tracking-wide text-muted-foreground uppercase">
              {asset.assetCode}
            </p>
          </div>
        </div>
        <StatusBadge label={ASSET_STATUS_LABELS[asset.status]} tone={assetStatusTone(asset.status)} />
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <p className="text-muted-foreground">{ASSET_CATEGORY_LABELS[asset.category]}</p>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            label={ASSET_CONDITION_LABELS[asset.condition]}
            tone={assetConditionTone(asset.condition)}
          />
          {asset.serialNumber ? (
            <span className="truncate text-xs text-muted-foreground">S/N {asset.serialNumber}</span>
          ) : null}
        </div>
        {holder ? (
          <div className="flex items-center gap-2 pt-1">
            <Avatar size="sm">
              <AvatarImage src={holder.profileImage || getDummyAvatarUrl(holder.id || holder.name)} alt="" />
              <AvatarFallback className="text-[10px]">{holder.initials}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{holder.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                Since {asset.currentAssignment?.assignedLabel}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            {asset.status === "available" ? "Ready to assign" : ASSET_STATUS_LABELS[asset.status]}
          </p>
        )}
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <Button size="sm" variant="outline" onClick={() => onHistory?.(asset)}>
          History
        </Button>
        {canManage ? (
          <AssetManageMenu
            asset={asset}
            onEdit={onEdit}
            onAssign={onAssign}
            onReturn={onReturn}
            onDelete={onDelete}
          />
        ) : null}
      </CardFooter>
    </Card>
  )
}

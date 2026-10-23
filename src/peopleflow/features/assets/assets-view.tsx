"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { LayoutGrid, Package, Plus, Table2, Wrench } from "lucide-react"
import { toast } from "sonner"

import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { ConfirmDialog } from "@hr/components/shared/confirm-dialog"
import { EmptyState } from "@hr/components/shared/empty-state"
import { LoadingSkeleton } from "@hr/components/shared/loading-state"
import { StatCard } from "@hr/components/shared/stat-card"
import { StatusBadge } from "@hr/components/shared/status-badge"
import { Button } from "@hr/components/ui/button"
import { ButtonGroup } from "@hr/components/ui/button-group"
import { Card, CardContent } from "@hr/components/ui/card"
import { Input } from "@hr/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@hr/components/ui/table"
import {
  ASSET_CATEGORIES,
  ASSET_CATEGORY_LABELS,
  ASSET_CONDITION_LABELS,
  ASSET_CONDITIONS,
  ASSET_STATUSES,
  ASSET_STATUS_LABELS,
  assetConditionTone,
  assetStatusTone,
} from "@hr/constants/assets"
import { PERMISSIONS } from "@hr/constants/permissions"
import { AssetCard, AssetManageMenu } from "@hr/features/assets/asset-card"
import { AssetFormDialog } from "@hr/features/assets/asset-form-dialog"
import { AssetHistoryDialog } from "@hr/features/assets/history-dialog"
import { AssignAssetDialog } from "@hr/features/assets/assign-dialog"
import { ReturnAssetDialog } from "@hr/features/assets/return-dialog"
import { useListParams } from "@hr/features/organization/list-filters"
import { ListPagination } from "@hr/features/organization/list-pagination"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { useAccess } from "@hr/hooks/use-access"
import { dashboardKeys } from "@hr/services/dashboard"
import { assetKeys, deleteAsset, listAssets } from "@hr/services/assets"
import { getErrorMessage } from "@hr/services/http"
import type {
  AssetCategory,
  AssetCondition,
  AssetStatus,
  InventoryAsset,
} from "@hr/types/assets"

function parseCategory(value: string | null): AssetCategory | undefined {
  return ASSET_CATEGORIES.includes(value as AssetCategory) ? (value as AssetCategory) : undefined
}

function parseStatus(value: string | null): AssetStatus | undefined {
  return ASSET_STATUSES.includes(value as AssetStatus) ? (value as AssetStatus) : undefined
}

function parseCondition(value: string | null): AssetCondition | undefined {
  return ASSET_CONDITIONS.includes(value as AssetCondition)
    ? (value as AssetCondition)
    : undefined
}

export function AssetsInventory({
  employeeId,
  formOpen: formOpenProp,
  onFormOpenChange,
  createNonce = 0,
}: {
  employeeId?: string
  formOpen?: boolean
  onFormOpenChange?: (open: boolean) => void
  createNonce?: number
} = {}) {
  const queryClient = useQueryClient()
  const searchParams = useSearchParams()
  const { replaceParams, setPage } = useListParams()
  const { can } = useAccess()
  const canManage = can(PERMISSIONS.ASSETS_MANAGE)
  const embedded = Boolean(employeeId)
  const [search, setSearch] = useState(embedded ? "" : (searchParams.get("q") ?? ""))
  const [appliedSearch, setAppliedSearch] = useState("")
  const [localPage, setLocalPage] = useState(1)
  const [localCategory, setLocalCategory] = useState<AssetCategory | undefined>()
  const [localStatus, setLocalStatus] = useState<AssetStatus | undefined>()
  const [localCondition, setLocalCondition] = useState<AssetCondition | undefined>()
  const [internalFormOpen, setInternalFormOpen] = useState(false)
  const formOpen = formOpenProp ?? internalFormOpen
  const setFormOpen = onFormOpenChange ?? setInternalFormOpen
  const [editing, setEditing] = useState<InventoryAsset | null>(null)
  const [assigning, setAssigning] = useState<InventoryAsset | null>(null)
  const [returning, setReturning] = useState<InventoryAsset | null>(null)
  const [historyAsset, setHistoryAsset] = useState<InventoryAsset | null>(null)
  const [pendingDelete, setPendingDelete] = useState<InventoryAsset | null>(null)
  const [deleting, setDeleting] = useState(false)

  const urlPage = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)
  const urlQ = searchParams.get("q") ?? undefined
  const urlCategory = parseCategory(searchParams.get("category"))
  const urlStatus = parseStatus(searchParams.get("status"))
  const urlCondition = parseCondition(searchParams.get("condition"))
  const view = searchParams.get("view") === "table" ? "table" : "grid"

  const page = embedded ? localPage : urlPage
  const q = embedded ? appliedSearch || undefined : urlQ
  const category = embedded ? localCategory : urlCategory
  const status = embedded ? localStatus : urlStatus
  const condition = embedded ? localCondition : urlCondition

  useEffect(() => {
    if (createNonce > 0) {
      setEditing(null)
    }
  }, [createNonce])

  useEffect(() => {
    if (embedded) return
    setSearch(searchParams.get("q") ?? "")
  }, [embedded, searchParams])

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      if (embedded) {
        const next = search.trim()
        setAppliedSearch(next)
        setLocalPage(1)
        return
      }

      const current = searchParams.get("q") ?? ""
      if (search === current) return
      replaceParams((params) => {
        if (search.trim()) params.set("q", search.trim())
        else params.delete("q")
        params.delete("page")
      })
    }, 300)
    return () => window.clearTimeout(timeout)
  }, [embedded, replaceParams, search, searchParams])

  const query = {
    search: q,
    category,
    status,
    condition,
    employeeId,
    page,
    limit: 12,
  }

  const listQuery = useQuery({
    queryKey: assetKeys.list(query),
    queryFn: () => listAssets(query),
  })

  const items = listQuery.data?.items ?? []
  const summary = listQuery.data?.summary
  const scoped = listQuery.data?.scoped ?? embedded
  const hasFilters = Boolean(q || category || status || condition)
  const viewMode = embedded ? "grid" : view

  async function invalidate() {
    await queryClient.invalidateQueries({ queryKey: assetKeys.all })
    await queryClient.invalidateQueries({ queryKey: dashboardKeys.summary })
  }

  function setFilter(key: "category" | "status" | "condition", value: string) {
    const next = !value || value === "all" ? undefined : value

    if (embedded) {
      if (key === "category") setLocalCategory(next as AssetCategory | undefined)
      if (key === "status") setLocalStatus(next as AssetStatus | undefined)
      if (key === "condition") setLocalCondition(next as AssetCondition | undefined)
      setLocalPage(1)
      return
    }

    replaceParams((params) => {
      if (!next) params.delete(key)
      else params.set(key, next)
      params.delete("page")
    })
  }

  function handlePageChange(nextPage: number) {
    if (embedded) {
      setLocalPage(nextPage)
      return
    }
    setPage(nextPage)
  }

  const cardActions = {
    canManage,
    onEdit: (item: InventoryAsset) => {
      setEditing(item)
      setFormOpen(true)
    },
    onAssign: setAssigning,
    onReturn: setReturning,
    onHistory: setHistoryAsset,
    onDelete: setPendingDelete,
  }

  return (
    <div className="space-y-6">
      {summary && !scoped ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="In catalog" value={String(summary.total)} hint="All tracked items" icon={Package} />
          <StatCard label="Available" value={String(summary.available)} hint="Ready to assign" />
          <StatCard label="Assigned" value={String(summary.assigned)} hint="With people today" />
          <StatCard
            label="In shop"
            value={String(summary.maintenance)}
            hint={`${summary.retired} retired`}
            icon={Wrench}
          />
        </div>
      ) : null}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, code, or serial"
          className="lg:max-w-sm"
          aria-label="Search assets"
        />
        <NativeSelect
          value={category ?? "all"}
          onChange={(event) => setFilter("category", event.target.value)}
          aria-label="Category"
        >
          <option value="all">All categories</option>
          {ASSET_CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {ASSET_CATEGORY_LABELS[item]}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect
          value={status ?? "all"}
          onChange={(event) => setFilter("status", event.target.value)}
          aria-label="Status"
        >
          <option value="all">All statuses</option>
          {ASSET_STATUSES.map((item) => (
            <option key={item} value={item}>
              {ASSET_STATUS_LABELS[item]}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect
          value={condition ?? "all"}
          onChange={(event) => setFilter("condition", event.target.value)}
          aria-label="Condition"
        >
          <option value="all">All conditions</option>
          {ASSET_CONDITIONS.map((item) => (
            <option key={item} value={item}>
              {ASSET_CONDITION_LABELS[item]}
            </option>
          ))}
        </NativeSelect>
        {!embedded ? (
          <ButtonGroup className="lg:ml-auto">
            <Button
              variant={viewMode === "grid" ? "default" : "outline"}
              size="sm"
              onClick={() =>
                replaceParams((params) => {
                  params.delete("view")
                })
              }
            >
              <LayoutGrid />
              Grid
            </Button>
            <Button
              variant={viewMode === "table" ? "default" : "outline"}
              size="sm"
              onClick={() => replaceParams((params) => params.set("view", "table"))}
            >
              <Table2 />
              Table
            </Button>
          </ButtonGroup>
        ) : null}
      </div>

      {listQuery.isLoading ? <LoadingSkeleton rows={6} /> : null}
      {listQuery.isError ? (
        <QueryErrorState
          title="Could not load assets"
          message={getErrorMessage(listQuery.error, "Unable to load the inventory")}
          onRetry={() => void listQuery.refetch()}
        />
      ) : null}

      {listQuery.data && items.length === 0 ? (
        <EmptyState
          icon={Package}
          title={hasFilters ? "No assets match" : scoped ? "No equipment assigned" : "No assets yet"}
          description={
            hasFilters
              ? "Try a different search or clear the filters."
              : scoped
                ? "When something is checked out to this person, it will appear here."
                : "Add laptops, badges, and other kit to start tracking assignments."
          }
          action={
            !hasFilters && canManage && !scoped ? (
              <Button
                onClick={() => {
                  setEditing(null)
                  setFormOpen(true)
                }}
              >
                <Plus />
                Add asset
              </Button>
            ) : null
          }
        />
      ) : null}

      {listQuery.data && items.length > 0 && viewMode === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((asset) => (
            <AssetCard key={asset.id} asset={asset} {...cardActions} />
          ))}
        </div>
      ) : null}

      {listQuery.data && items.length > 0 && viewMode === "table" ? (
        <Card>
          <CardContent className="px-0 pt-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Asset</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Condition</TableHead>
                  <TableHead>Assigned to</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((asset) => (
                  <TableRow key={asset.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{asset.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {asset.assetCode}
                          {asset.serialNumber ? ` · ${asset.serialNumber}` : ""}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>{ASSET_CATEGORY_LABELS[asset.category]}</TableCell>
                    <TableCell>
                      <StatusBadge
                        label={ASSET_CONDITION_LABELS[asset.condition]}
                        tone={assetConditionTone(asset.condition)}
                      />
                    </TableCell>
                    <TableCell>{asset.currentAssignment?.employee?.name ?? "—"}</TableCell>
                    <TableCell>
                      <StatusBadge
                        label={ASSET_STATUS_LABELS[asset.status]}
                        tone={assetStatusTone(asset.status)}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button size="sm" variant="ghost" onClick={() => setHistoryAsset(asset)}>
                          History
                        </Button>
                        {canManage ? (
                          <AssetManageMenu
                            asset={asset}
                            onEdit={cardActions.onEdit}
                            onAssign={setAssigning}
                            onReturn={setReturning}
                            onDelete={setPendingDelete}
                          />
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : null}

      {listQuery.data ? (
        <ListPagination
          page={listQuery.data.page}
          totalPages={listQuery.data.totalPages}
          total={listQuery.data.total}
          onPageChange={handlePageChange}
        />
      ) : null}

      <AssetFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open)
          if (!open) setEditing(null)
        }}
        asset={editing}
        onSaved={invalidate}
      />
      <AssignAssetDialog
        asset={assigning}
        open={Boolean(assigning)}
        onOpenChange={(open) => {
          if (!open) setAssigning(null)
        }}
        onSaved={invalidate}
      />
      <ReturnAssetDialog
        asset={returning}
        open={Boolean(returning)}
        onOpenChange={(open) => {
          if (!open) setReturning(null)
        }}
        onSaved={invalidate}
      />
      <AssetHistoryDialog
        asset={historyAsset}
        open={Boolean(historyAsset)}
        onOpenChange={(open) => {
          if (!open) setHistoryAsset(null)
        }}
      />
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open && !deleting) setPendingDelete(null)
        }}
        title="Delete this asset?"
        description="Assignment history for this item will be removed. Return it first if someone still has it."
        confirmLabel="Delete"
        tone="danger"
        confirming={deleting}
        onConfirm={async () => {
          if (!pendingDelete) return
          setDeleting(true)
          try {
            await deleteAsset(pendingDelete.id)
            toast.success("Asset deleted")
            setPendingDelete(null)
            await invalidate()
          } catch (error) {
            toast.error(getErrorMessage(error, "Unable to delete this asset"))
          } finally {
            setDeleting(false)
          }
        }}
      />
    </div>
  )
}

export function AssetsPageView() {
  const { can } = useAccess()
  const canManage = can(PERMISSIONS.ASSETS_MANAGE)
  const canReadCatalog = can(PERMISSIONS.ASSETS_READ) || canManage
  const [formOpen, setFormOpen] = useState(false)
  const [createNonce, setCreateNonce] = useState(0)

  return (
    <PageContainer width="wide">
      <PageHeader
        title={canReadCatalog ? "Assets" : "My assets"}
        description={
          canReadCatalog
            ? "Track hardware, badges, and kit — who has what, and what is free to assign."
            : "Equipment currently checked out to you."
        }
        actions={
          canManage ? (
            <Button
              onClick={() => {
                setCreateNonce((value) => value + 1)
                setFormOpen(true)
              }}
            >
              <Plus />
              Add asset
            </Button>
          ) : null
        }
      />
      <AssetsInventory
        formOpen={formOpen}
        onFormOpenChange={setFormOpen}
        createNonce={createNonce}
      />
    </PageContainer>
  )
}

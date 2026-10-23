"use client"

import { useCallback, useEffect, useState, type ReactNode } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import { Input } from "@hr/components/ui/input"
import { NativeSelect } from "@hr/features/organization/native-select"
import type { ListQuery } from "@hr/types/organization"

export function useListQueryState(): Pick<ListQuery, "search" | "isActive" | "departmentId"> & {
  page: number
} {
  const searchParams = useSearchParams()
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1)
  const search = searchParams.get("q") ?? undefined
  const status = searchParams.get("status")
  const departmentId = searchParams.get("departmentId") ?? undefined

  return {
    page,
    search,
    isActive: status === "true" ? "true" : status === "false" ? "false" : undefined,
    departmentId: departmentId && departmentId !== "all" ? departmentId : undefined,
  }
}

export function useListParams() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const queryString = searchParams.toString()

  const replaceParams = useCallback(
    (update: (params: URLSearchParams) => void) => {
      const params = new URLSearchParams(queryString)
      update(params)
      const query = params.toString()
      router.replace(query ? `${pathname}?${query}` : pathname)
    },
    [pathname, queryString, router]
  )

  function setPage(page: number) {
    replaceParams((params) => {
      if (page <= 1) {
        params.delete("page")
      } else {
        params.set("page", String(page))
      }
    })
  }

  return { searchParams, replaceParams, setPage }
}

type ListFiltersProps = {
  searchPlaceholder: string
  extra?: ReactNode
}

export function ListFilters({ searchPlaceholder, extra }: ListFiltersProps) {
  const { searchParams, replaceParams } = useListParams()
  const [search, setSearch] = useState(searchParams.get("q") ?? "")

  useEffect(() => {
    setSearch(searchParams.get("q") ?? "")
  }, [searchParams])

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const current = searchParams.get("q") ?? ""
      if (search === current) {
        return
      }

      replaceParams((params) => {
        if (search.trim()) {
          params.set("q", search.trim())
        } else {
          params.delete("q")
        }
        params.delete("page")
      })
    }, 300)

    return () => window.clearTimeout(timeout)
  }, [replaceParams, search, searchParams])

  const status = searchParams.get("status") ?? "all"

  function setStatus(value: string) {
    replaceParams((params) => {
      if (value === "all") {
        params.delete("status")
      } else {
        params.set("status", value)
      }
      params.delete("page")
    })
  }

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <Input
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder={searchPlaceholder}
        className="lg:max-w-sm"
        aria-label="Search"
      />
      <NativeSelect
        value={status}
        onChange={(event) => setStatus(event.target.value)}
        aria-label="Status"
      >
        <option value="all">All statuses</option>
        <option value="true">Active</option>
        <option value="false">Inactive</option>
      </NativeSelect>
      {extra}
    </div>
  )
}

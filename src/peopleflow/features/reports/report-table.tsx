"use client"

import { BarChart3, Download } from "lucide-react"

import { EmptyState } from "@hr/components/shared/empty-state"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@hr/components/ui/table"
import { cn } from "@hr/lib/utils"
import type { ReportTableColumn, ReportTableRow } from "@hr/types/reports"

function csvEscape(value: string | number | null) {
  const text = value == null ? "" : String(value)
  if (/[",\n]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`
  }
  return text
}

function downloadCsv(filename: string, columns: ReportTableColumn[], rows: ReportTableRow[]) {
  const header = columns.map((column) => csvEscape(column.label)).join(",")
  const body = rows.map((row) => columns.map((column) => csvEscape(row[column.key] ?? "")).join(",")).join("\n")
  const blob = new Blob([`\uFEFF${header}\n${body}`], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function ReportTable({
  title,
  columns,
  rows,
  filename,
}: {
  title: string
  columns: ReportTableColumn[]
  rows: ReportTableRow[]
  filename: string
}) {
  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>Structured for export. CSV uses the visible columns.</CardDescription>
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={rows.length === 0}
          onClick={() => downloadCsv(filename, columns, rows)}
        >
          <Download />
          Export CSV
        </Button>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No rows"
            description="Nothing matches this range and department."
            className="border-0 py-10 shadow-none"
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((column) => (
                  <TableHead
                    key={column.key}
                    className={cn(column.align === "right" && "text-right")}
                  >
                    {column.label}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row, index) => (
                <TableRow key={`${String(row[columns[0]?.key] ?? "row")}-${index}`}>
                  {columns.map((column, columnIndex) => (
                    <TableCell
                      key={column.key}
                      className={cn(
                        column.align === "right" && "text-right font-number",
                        columnIndex === 0 && "font-medium"
                      )}
                    >
                      {row[column.key] ?? "—"}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}

import { StatusBadge } from "@hr/components/shared/status-badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@hr/components/ui/table"
import { formatDuration, statusLabel, statusTone } from "@hr/features/attendance/helpers"
import type { AttendanceRecord } from "@hr/types/attendance"

export function AttendanceHistoryTable({
  records,
  empty = "No attendance in this range.",
}: {
  records: AttendanceRecord[]
  empty?: string
}) {
  if (records.length === 0) {
    return <p className="px-1 py-6 text-sm text-muted-foreground">{empty}</p>
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Date</TableHead>
          <TableHead>In</TableHead>
          <TableHead>Out</TableHead>
          <TableHead>Worked</TableHead>
          <TableHead>Break</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {records.map((record) => (
          <TableRow key={record.id}>
            <TableCell>{record.date}</TableCell>
            <TableCell>{record.checkInLabel ?? "—"}</TableCell>
            <TableCell>{record.checkOutLabel ?? "—"}</TableCell>
            <TableCell>{formatDuration(record.workingMinutes)}</TableCell>
            <TableCell>{formatDuration(record.breakMinutes)}</TableCell>
            <TableCell>
              <StatusBadge label={statusLabel(record.status)} tone={statusTone(record.status)} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

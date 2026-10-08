import { NumberValue } from "@hr/components/shared/typography"
import { StatusBadge } from "@hr/components/shared/status-badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import { Progress } from "@hr/components/ui/progress"
import { EmptyState } from "@hr/components/shared/empty-state"
import { leaveTypeTone } from "@hr/constants/leave"
import { Umbrella } from "lucide-react"
import type { LeaveBalance } from "@hr/types/leave"

export function LeaveBalanceCards({
  year,
  items,
}: {
  year: number
  items: LeaveBalance[]
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={Umbrella}
        title="No leave balances"
        description="Leave types for this year will appear here once they are set up."
      />
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => {
        const usedPercent = item.total === 0 ? 0 : Math.min(100, Math.round((item.used / item.total) * 100))
        return (
          <Card key={item.id}>
            <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
              <div>
                <CardTitle className="text-base">{item.leaveType.name}</CardTitle>
                <CardDescription>
                  {item.leaveType.code} · {year}
                </CardDescription>
              </div>
              <StatusBadge
                label={item.leaveType.isPaid ? "Paid" : "Unpaid"}
                tone={item.leaveType.isPaid ? leaveTypeTone(item.leaveType.name) : "muted"}
              />
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">Remaining</p>
                  <NumberValue>{item.remaining}</NumberValue>
                </div>
                <p className="text-sm text-muted-foreground">
                  {item.used} used · {item.total} total
                </p>
              </div>
              <Progress value={usedPercent} className="w-full">
                <span className="sr-only">{usedPercent}% used</span>
              </Progress>
              {item.pending > 0 ? (
                <p className="text-xs text-muted-foreground">
                  {item.pending} day{item.pending === 1 ? "" : "s"} pending · {item.available} available
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">{item.available} days available</p>
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

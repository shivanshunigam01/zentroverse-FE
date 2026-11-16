import Link from "next/link"
import { Umbrella } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@hr/components/ui/avatar"
import { Button } from "@hr/components/ui/button"
import { StatusBadge } from "@hr/components/shared/status-badge"
import { paths } from "@hr/constants/paths"
import { DashboardPanel } from "@hr/features/dashboard/dashboard-panel"
import { WidgetEmpty } from "@hr/features/dashboard/widget-empty"
import type { DashboardUpcomingLeave } from "@hr/types/dashboard"
import { getDummyAvatarUrl } from "@hr/lib/dummy-avatar"

const leaveTone: Record<string, "brand" | "muted" | "warning" | "success"> = {
  Annual: "brand",
  Sick: "warning",
  Casual: "muted",
  "Remote day": "muted",
  "Comp-off": "warning",
  Parental: "success",
  Unpaid: "muted",
}

export function UpcomingLeaves({ leaves }: { leaves: DashboardUpcomingLeave[] }) {
  return (
    <DashboardPanel
      title="Upcoming leaves"
      description="Who will be out next."
      action={
        <Button
          nativeButton={false}
          render={<Link href={paths.leave} />}
          variant="ghost"
          size="sm"
        >
          Leave
        </Button>
      }
    >
      {leaves.length === 0 ? (
        <WidgetEmpty
          icon={Umbrella}
          title="No upcoming leave"
          description="When people book time away, it will appear here."
        />
      ) : (
        <ul className="space-y-3">
          {leaves.map((leave) => (
            <li key={leave.id} className="flex items-center gap-3">
              <Avatar size="sm">
                <AvatarImage src={leave.profileImage || getDummyAvatarUrl(leave.id || leave.name)} alt="" />
                <AvatarFallback className="text-[10px]">{leave.initials}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{leave.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {leave.department} · {leave.range}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <StatusBadge
                  label={leave.type}
                  tone={leaveTone[leave.type] ?? "muted"}
                />
                <span className="text-[11px] text-muted-foreground">{leave.starts}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </DashboardPanel>
  )
}

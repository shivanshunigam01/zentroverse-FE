import { Cake } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@hr/components/ui/avatar"
import { DashboardPanel } from "@hr/features/dashboard/dashboard-panel"
import { WidgetEmpty } from "@hr/features/dashboard/widget-empty"
import type { DashboardBirthday } from "@hr/types/dashboard"
import { getDummyAvatarUrl } from "@hr/lib/dummy-avatar"

export function UpcomingBirthdays({ people }: { people: DashboardBirthday[] }) {
  return (
    <DashboardPanel title="Upcoming birthdays" description="A reason to say hello.">
      {people.length === 0 ? (
        <WidgetEmpty
          icon={Cake}
          title="No birthdays soon"
          description="We’ll surface the next celebrations here."
        />
      ) : (
        <ul className="space-y-3">
          {people.map((person) => (
            <li key={person.id} className="flex items-center gap-3">
              <Avatar size="sm">
                <AvatarImage src={person.profileImage || getDummyAvatarUrl(person.id || person.name)} alt="" />
                <AvatarFallback className="bg-coral/12 text-[10px] text-foreground">
                  {person.initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{person.name}</p>
                <p className="text-xs text-muted-foreground">
                  Turns {person.turning} · {person.when}
                </p>
              </div>
              <span className="font-heading text-xs font-medium text-muted-foreground">
                {person.date}
              </span>
            </li>
          ))}
        </ul>
      )}
    </DashboardPanel>
  )
}

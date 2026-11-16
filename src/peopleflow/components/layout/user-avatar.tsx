"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@hr/components/ui/avatar"
import { cn, getInitials } from "@hr/lib/utils"
import { getDummyAvatarUrl } from "@hr/lib/dummy-avatar"

type UserAvatarProps = {
  name: string
  src?: string | null
  size?: "sm" | "default" | "lg"
  className?: string
}

export function UserAvatar({ name, src, size = "sm", className }: UserAvatarProps) {
  return (
    <Avatar size={size} className={className}>
      <AvatarImage src={src || getDummyAvatarUrl(name)} alt="" />
      <AvatarFallback
        className={cn(
          "bg-primary text-primary-foreground",
          size === "lg" ? "text-base" : "text-[10px]"
        )}
      >
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  )
}

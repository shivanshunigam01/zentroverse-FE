import {
  Armchair,
  Car,
  Headphones,
  IdCard,
  Laptop,
  Monitor,
  Package,
  Smartphone,
  Tablet,
  type LucideIcon,
} from "lucide-react"

import type { AssetCategory } from "@hr/types/assets"

export const ASSET_CATEGORY_ICONS: Record<AssetCategory, LucideIcon> = {
  laptop: Laptop,
  monitor: Monitor,
  phone: Smartphone,
  tablet: Tablet,
  accessories: Headphones,
  furniture: Armchair,
  badge: IdCard,
  vehicle: Car,
  other: Package,
}

export const ASSET_CATEGORY_TINT: Record<AssetCategory, string> = {
  laptop: "bg-coral/15 text-foreground",
  monitor: "bg-navy/10 text-foreground",
  phone: "bg-success/15 text-foreground",
  tablet: "bg-warning/20 text-warning-foreground",
  accessories: "bg-muted text-foreground",
  furniture: "bg-navy/10 text-foreground",
  badge: "bg-coral/15 text-foreground",
  vehicle: "bg-success/15 text-foreground",
  other: "bg-muted text-foreground",
}

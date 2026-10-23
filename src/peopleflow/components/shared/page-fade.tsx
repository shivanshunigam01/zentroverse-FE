"use client"

import { motion } from "framer-motion"
import { usePathname } from "next/navigation"

import { fadeUp } from "@hr/lib/motion"

export function PageFade({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <motion.div key={pathname} {...fadeUp}>
      {children}
    </motion.div>
  )
}

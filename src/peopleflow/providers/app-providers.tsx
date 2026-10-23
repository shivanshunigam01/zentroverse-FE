"use client"

import { AuthProvider } from "@hr/providers/auth-provider"
import { QueryProvider } from "@hr/providers/query-provider"
import { ThemeProvider } from "@hr/providers/theme-provider"
import { TooltipProvider } from "@hr/components/ui/tooltip"
import { Toaster } from "@hr/components/ui/sonner"

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <QueryProvider>
        <AuthProvider>
          <TooltipProvider delay={200}>
            {children}
            <Toaster position="top-right" />
          </TooltipProvider>
        </AuthProvider>
      </QueryProvider>
    </ThemeProvider>
  )
}

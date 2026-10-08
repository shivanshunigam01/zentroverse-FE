import { useEffect, type ReactNode } from "react"

import { Logo } from "@hr/components/shared/logo"
import { appConfig } from "@hr/constants/app"

export function AuthShell({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.title = "Sign in · Zentroverse"
  }, [])

  return (
    <div className="flex min-h-svh bg-background">
      <aside className="relative hidden w-[42%] shrink-0 flex-col justify-between bg-navy px-10 py-10 text-white lg:flex">
        <Logo
          markClassName="bg-white text-navy shadow-none"
          className="[&_span.font-heading]:text-white"
        />
        <div className="max-w-sm space-y-3">
          <p className="font-heading text-3xl font-semibold tracking-tight text-balance">
            {appConfig.tagline}
          </p>
          <p className="text-sm leading-6 text-white/70">
            Sign in with your Zentroverse account. Management can run people, payroll, and hiring. Team members see their own attendance, leave, and profile.
          </p>
        </div>
        <p className="text-xs text-white/45">{appConfig.name}</p>
      </aside>
      <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <main id="main-content" tabIndex={-1} className="w-full max-w-md space-y-6 outline-none">
          <div className="lg:hidden">
            <Logo />
          </div>
          {children}
        </main>
      </div>
    </div>
  )
}

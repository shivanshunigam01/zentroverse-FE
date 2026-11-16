import type { ReactNode } from "react"
import { Logo } from "@hr/components/shared/logo"

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate flex h-svh overflow-hidden bg-background">
      <main id="main-content" tabIndex={-1} className="relative order-1 flex h-full min-h-0 w-full flex-col overflow-hidden px-6 py-7 outline-none sm:px-10 lg:w-[62%] lg:flex-none lg:px-16 lg:py-9 xl:px-24">
        <div className="relative z-10 flex items-center justify-between">
          <Logo />
           
        </div>
        <div aria-hidden="true" className="auth-soft-glow pointer-events-none absolute inset-0" />
        <div className="relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-contain [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="mx-auto flex min-h-full w-full max-w-[30rem] flex-col justify-center py-10 lg:ml-auto lg:mr-[8%]">
            {children}
          </div>
        </div>
        <p className="relative z-10 pt-5 text-xs text-muted-foreground/70">PeopleFlow · A little more human, every day.</p>
      </main>
      <aside aria-label="PeopleFlow brand" className="auth-art-panel relative order-2 hidden h-full w-[38%] shrink-0 overflow-hidden lg:block">
        <div className="auth-art-orb" aria-hidden="true" />
        <div className="auth-art-ribbon" aria-hidden="true" />
        <div className="auth-brand-medallion">
          <span className="auth-brand-halo" aria-hidden="true" />
          <span className="auth-brand-disc">
            <Logo collapsed markClassName="size-[5.5rem] rounded-xl bg-transparent shadow-none" />
          </span>
        </div>
        <div className="absolute bottom-12 right-10 z-10 text-right text-white/90">
          <p className="font-heading text-lg font-semibold tracking-tight">PeopleFlow</p>
          <p className="mt-1 text-xs text-white/75">People first. Work flows.</p>
        </div>
      </aside>
    </div>
  )
}

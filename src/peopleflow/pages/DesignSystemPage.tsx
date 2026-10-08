import Link from "next/link"
import { ArrowRight, Component, Layers, Palette } from "lucide-react"

import { StatCard } from "@hr/components/shared/stat-card"
import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import { appConfig } from "@hr/constants/app"
import { paths } from "@hr/constants/paths"

const architecture = [
  {
    title: "App Router",
    body: "Route groups isolate the product shell from future auth and marketing surfaces.",
  },
  {
    title: "Design tokens",
    body: "CSS variables plus a TypeScript mirror keep color, type, and space consistent.",
  },
  {
    title: "UI primitives",
    body: "shadcn/ui on Base UI, extended with Zentroverse variants for coral, success, and warning.",
  },
  {
    title: "State & data",
    body: "Zustand for shell chrome. TanStack Query and React Hook Form + Zod for upcoming modules.",
  },
]

const nextSteps = [
  {
    href: paths.foundations,
    title: "Foundations",
    description: "Color, type, spacing, and elevation.",
    icon: Palette,
  },
  {
    href: paths.components,
    title: "Components",
    description: "Buttons, inputs, overlays, and data display.",
    icon: Component,
  },
  {
    href: paths.patterns,
    title: "Patterns",
    description: "Forms, empty states, and confirmation flows.",
    icon: Layers,
  },
]

export default function DesignSystemPage() {
  return (
    <PageContainer>
      <PageHeader
        eyebrow="Foundation"
        title={appConfig.tagline}
        description="Zentroverse’s design system lives inside the authenticated shell so product screens and primitives stay on the same tokens."
        actions={
          <>
            <Button nativeButton={false} render={<Link href={paths.components} />} variant="brand">
              View components
              <ArrowRight data-icon="inline-end" />
            </Button>
            <Button nativeButton={false} render={<Link href={paths.foundations} />} variant="outline">
              Foundations
            </Button>
          </>
        }
      />

      <div className="mb-10 grid gap-4 sm:grid-cols-3">
        <StatCard label="Shell" value="Ready" hint="Sidebar, topbar, theme" />
        <StatCard label="Theming" value="Light / dark" hint="System-aware, token-driven" />
        <StatCard label="Modules" value="Layout" hint="Pages are placeholders" />
      </div>

      <div className="mb-10 grid gap-4 md:grid-cols-2">
        {architecture.map((item) => (
          <Card key={item.title}>
            <CardHeader>
              <CardTitle>{item.title}</CardTitle>
              <CardDescription>{item.body}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {nextSteps.map((item) => (
          <Link key={item.href} href={item.href} className="group">
            <Card className="h-full transition-colors group-hover:bg-muted/40">
              <CardHeader>
                <item.icon className="mb-2 size-4 text-coral" />
                <CardTitle className="flex items-center justify-between">
                  {item.title}
                  <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </PageContainer>
  )
}

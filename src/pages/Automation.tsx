import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  MessageSquare,
  Phone,
  MapPinned,
  GitBranch,
  Car,
  FileBarChart,
  Radio,
  Webhook,
  Zap,
  Check,
  Sparkles,
  Shield,
  Lock,
  Server,
  FileJson,
  BarChart3,
  Clock,
  ArrowRight,
  XCircle,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { pricingPlans } from "@/data/pricingPlans";

const stats = [
  { label: "Median time-to-first-automation", value: "11 days", hint: "From signed SOW to first live flow" },
  { label: "Channels unified / tenant", value: "9+", hint: "WhatsApp, voice, SMS, web, ads & more" },
  { label: "Field events / day (peak)", value: "420k", hint: "Geofenced pings + visit proofs" },
  { label: "Voice minutes logged", value: "3.2M+", hint: "Autodialer + manual with QA sampling" },
];

const automationTools = [
  {
    icon: MessageSquare,
    title: "WhatsApp Business automation",
    desc: "Official API, broadcasts, chatbots, templates & inbox routing — same stack as enterprise WhatsApp programs.",
  },
  {
    icon: Phone,
    title: "Autodialer & voice",
    desc: "Preview or progressive dial, click-to-call, recordings, disposition codes & live dashboards for managers.",
  },
  {
    icon: MapPinned,
    title: "Dristi X — field intelligence",
    desc: "GPS trails, geofenced check-ins & proof-of-visit for reps in the field — not just desk CRM.",
  },
  {
    icon: GitBranch,
    title: "Workflow & drip engine",
    desc: "Visual journeys: triggers, delays, branches and auto follow-ups so no lead stalls between teams.",
  },
  {
    icon: Radio,
    title: "Omnichannel capture",
    desc: "Web forms, ads, missed-call, SMS & WhatsApp in one timeline with AI-assisted tagging.",
  },
  {
    icon: Webhook,
    title: "Integrations & webhooks",
    desc: "Push events to ERP, billing or data warehouse — REST hooks and secure connectors for your stack.",
  },
  {
    icon: Car,
    title: "Virtual showroom",
    desc: "Digital catalogues, trims, EMI calculators & shareable links built for automobile retail velocity.",
  },
  {
    icon: FileBarChart,
    title: "Credit workflow automation",
    desc: "CIBIL / Experian checks with structured PDF reports inside the deal flow — fewer back-and-forth emails.",
  },
  {
    icon: Sparkles,
    title: "AI assist (Gen 2)",
    desc: "Suggested replies, lead scoring, next-best-action nudges and call summaries baked into everyday work.",
  },
  {
    icon: BarChart3,
    title: "Voice QA & analytics",
    desc: "Sample calls, scorecards, keyword spotting and conversion attribution tied back to campaigns.",
  },
  {
    icon: Layers,
    title: "Sandbox & versioning",
    desc: "Clone production flows into sandboxes, run UAT with stakeholders, then promote with one click.",
  },
  {
    icon: Clock,
    title: "SLA monitors",
    desc: "Queue health, template expiry alerts and webhook failure retries so ops wakes up before customers do.",
  },
];

const rollout = [
  { step: "01", title: "Discovery sprint", body: "We inventory channels, compliance needs and data residency before touching configs." },
  { step: "02", title: "Blueprint & sandbox", body: "Flows cloned to a safe tenant — your team signs off on scripts, dispositions and SLAs." },
  { step: "03", title: "Phased go-live", body: "WhatsApp + voice first, then field & credit modules — each gate has rollback playbooks." },
  { step: "04", title: "Optimize loop", body: "Weekly reviews on funnel metrics, template health and dialer efficiency with your rev ops." },
];

const comparison = {
  legacy: [
    "Five different logins for CRM, dialer, WhatsApp, sheets & BI",
    "No single source of truth for field vs desk activity",
    "Manual PDF chasing for credit & finance approvals",
  ],
  gen2: [
    "One graph: conversations, calls, visits & documents together",
    "Automation + humans with guardrails & audit trails built in",
    "Experiments, versioning and observability without extra tools",
  ],
};

const industries = [
  {
    id: "auto",
    label: "Automotive",
    headline: "Dealer groups & OEM field teams",
    body: "Virtual showroom, test-drive booking, EMI calculators, Dristi X for test-drive proof, and WhatsApp nurture for cold leads from Meta & Google.",
    bullets: ["Inventory sync to microsites", "Service reminders & PDI checklists", "Regional campaign orchestration"],
  },
  {
    id: "bfsi",
    label: "BFSI & NBFC",
    headline: "Origination & collections at scale",
    body: "Credit bureau pulls with structured PDFs in the deal room, autodialer campaigns with compliance wrap codes, and WhatsApp for soft nudges inside the regulatory window.",
    bullets: ["Role-based data masking", "Consent capture on every template", "Queue prioritization by risk band"],
  },
  {
    id: "dist",
    label: "Distribution",
    headline: "Beat suppliers & modern trade",
    body: "Beat-plan adherence, van-sales GPS, distributor WhatsApp broadcasts, and webhook bridges into legacy ERP without ripping out SAP or Tally overnight.",
    bullets: ["Geo heatmaps for coverage gaps", "Scheme rollout A/B on WhatsApp", "Stock-out alerts to ASM dashboards"],
  },
];

const securityItems = [
  { icon: Shield, title: "Tenant isolation", desc: "Dedicated namespaces, encrypted secrets and per-brand template libraries." },
  { icon: Lock, title: "Least-privilege RBAC", desc: "Fine-grained roles for agents, TLs, partners and auditors with SSO hooks on Enterprise." },
  { icon: Server, title: "Data residency options", desc: "IN-first defaults with EU / US routing discussions for global parents." },
  { icon: FileJson, title: "Exportable audit logs", desc: "Immutable trails for template sends, dial attempts and field events — CSV or SIEM stream." },
];

const terminologies = [
  {
    title: "Conversation window",
    body: "Meta-defined 24-hour session for free-form replies after a user messages you — we automate hand-offs so you never miss it.",
  },
  {
    title: "Template messages",
    body: "Pre-approved WhatsApp notifications for promos, OTPs and nudges — we help you get templates live faster.",
  },
  {
    title: "Disposition & wrap",
    body: "Structured outcomes after every dial or visit so reporting stays clean without reps fighting spreadsheets.",
  },
  {
    title: "Gen 2 orchestration",
    body: "Our second-generation layer ties channels, data and AI into one graph instead of five disconnected SaaS tools.",
  },
  {
    title: "Warm handoff",
    body: "When a bot hits intent limits, the same thread routes to a human with full transcript and suggested macros.",
  },
  {
    title: "Throughput caps",
    body: "Carrier and BSP limits are modeled up front so campaigns throttle gracefully instead of failing silently.",
  },
];

const faqs = [
  {
    q: "Is WhatsApp pricing separate from Zentroverse?",
    a: "Yes — Meta bills conversations directly. We quote platform fees here; your WhatsApp BSP / cloud charges appear on Meta’s invoice.",
  },
  {
    q: "Can we mix INR and international billing?",
    a: "Absolutely. Enterprise customers can consolidate in USD or EUR while local teams stay on INR plans.",
  },
  {
    q: "How fast can autodialer go live?",
    a: "Most teams launch within 2–3 weeks after telephony verification; complex IVR trees may add another sprint.",
  },
  {
    q: "Do you support dealerships only?",
    a: "No — while we excel at automotive flows, the same automation stack powers manufacturing, finance and services teams globally.",
  },
  {
    q: "Can we bring our own telephony carrier?",
    a: "Yes on Enterprise — we integrate with approved SBCs and mirror dispositions back into Zentroverse for reporting parity.",
  },
  {
    q: "What about custom scoring models?",
    a: "Pro and Enterprise can plug proprietary scores into routing rules; we expose webhooks and batch import paths for your data science team.",
  },
  {
    q: "How do upgrades between tiers work?",
    a: "Prorated upgrades unlock modules immediately; downgrades align to billing period end so automations can be safely de-scoped.",
  },
];

const partners = ["OEM programs", "NBFC partners", "Dealer groups", "BPO networks", "Agency holding cos"];

/** Full automation landing — rendered inside AutomationLayout at `/automation`. */
const AutomationHome = () => {
  return (
      <main>
        {/* Hero */}
        <section className="automation-hero-shell border-b border-border/80 pt-28 md:pt-32 pb-16 md:pb-20">
          <div className="container">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-7">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
                >
                  <Zap className="h-3.5 w-3.5" />
                  Generation 2 control plane
                </motion.div>
                <motion.h1
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 }}
                  className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl md:text-5xl lg:text-[2.65rem] lg:leading-[1.08]"
                >
                  Run every growth lever from{" "}
                  <span className="bg-gradient-to-r from-primary via-[hsl(190,90%,52%)] to-primary bg-clip-text text-transparent">
                    one automation fabric
                  </span>
                  .
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg"
                >
                  This surface is intentionally different from our marketing site: darker chrome, teal signal colour, and
                  operator-first density. Explore modules, rollout design, transparent fees, and the language your CFO will
                  ask about — all in one pass.
                </motion.p>
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="mt-8 flex flex-wrap gap-3"
                >
                  <Button variant="hero" size="lg" asChild>
                    <a href="#pricing">View pricing</a>
                  </Button>
                  <Button variant="outline" size="lg" className="border-border/80 bg-background/40" asChild>
                    <a href="#automation-tools">Browse modules</a>
                  </Button>
                  <Button variant="ghost" size="lg" className="text-muted-foreground hover:text-foreground" asChild>
                    <a href="/#contact">Contact us</a>
                  </Button>
                </motion.div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="automation-panel relative overflow-hidden p-6 lg:col-span-5"
              >
                <div className="mb-5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-primary">At a glance</p>
                    <h2 className="mt-1 text-lg font-bold text-foreground">Channels your team runs in one place</h2>
                  </div>
                </div>
                <ul className="space-y-3">
                  {[
                    {
                      icon: MessageSquare,
                      title: "WhatsApp & messaging",
                      line: "Broadcasts, bots, templates and inbox — tied to every deal.",
                    },
                    {
                      icon: Phone,
                      title: "Autodialer & voice",
                      line: "Click-to-call, recordings and dispositions without a separate dialer app.",
                    },
                    {
                      icon: MapPinned,
                      title: "Dristi X — field teams",
                      line: "Routes, visit proof and GPS context next to desk CRM data.",
                    },
                    {
                      icon: FileBarChart,
                      title: "Credit & documents",
                      line: "Bureau checks and PDFs attached to the opportunity, not email threads.",
                    },
                    {
                      icon: Sparkles,
                      title: "AI assist (Gen 2)",
                      line: "Summaries, next-best-action and scoring on the same timeline.",
                    },
                  ].map((row) => (
                    <li
                      key={row.title}
                      className="flex gap-3 rounded-xl border border-border/60 bg-background/40 px-3 py-3 transition-colors hover:border-primary/35"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary">
                        <row.icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground">{row.title}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{row.line}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="automation-glow-line mt-5" />
                <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                  Illustrative overview only — see{" "}
                  <a href="#automation-tools" className="font-medium text-primary underline-offset-4 hover:underline">
                    full module catalogue
                  </a>{" "}
                  below for every capability and tier limits.
                </p>
              </motion.div>
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 border-t border-border/60 pt-8 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground/70">
              <span className="w-full text-center sm:w-auto">Operators under NDA</span>
              {partners.map((p) => (
                <span key={p} className="text-muted-foreground/40">
                  {p}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing — placed up front for quick scanning */}
        <section id="pricing" className="border-y border-border/80 bg-muted/15 py-16 md:py-20">
          <div className="container">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <h2 className="text-2xl font-bold md:text-3xl">Transparent platform fees</h2>
              <p className="mt-3 text-sm text-muted-foreground md:text-base">
                Channel costs (Meta, telecom, credit bureaus) pass through at cost. Figures below are Zentroverse software
                fees — final numbers follow discovery.
              </p>
            </div>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {pricingPlans.map((p) => (
                <div
                  key={p.name}
                  className={cn(
                    "flex flex-col rounded-2xl border bg-card/80 p-6 backdrop-blur-sm",
                    p.highlighted ? "border-primary shadow-[0_0_0_1px_hsl(var(--primary)/0.35)] shadow-elegant xl:-translate-y-1" : "border-border/80",
                  )}
                >
                  <div className="mb-4">
                    <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{p.name}</div>
                    <div className="mt-2 flex items-baseline gap-1">
                      <span className="text-3xl font-extrabold tracking-tight text-foreground">{p.price}</span>
                      {p.period ? <span className="text-sm text-muted-foreground">{p.period}</span> : null}
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">{p.blurb}</p>
                  </div>
                  <Button variant={p.highlighted ? "hero" : "outline"} className="mb-5 w-full border-border/80" asChild>
                    <a href="/#contact">{p.cta}</a>
                  </Button>
                  <ul className="flex-1 space-y-2.5 text-sm">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <span className="text-muted-foreground">{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="border-b border-border/80 bg-muted/20 py-12 md:py-14">
          <div className="container">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                  className="automation-panel p-5"
                >
                  <div className="font-mono text-2xl font-bold tracking-tight text-primary md:text-3xl">{s.value}</div>
                  <div className="mt-2 text-sm font-semibold text-foreground">{s.label}</div>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{s.hint}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Narrative */}
        <section className="py-16 md:py-20">
          <div className="container">
            <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
              <div>
                <h2 className="text-2xl font-bold tracking-tight md:text-3xl">Why this page looks different</h2>
                <p className="mt-4 text-muted-foreground leading-relaxed">
                  Marketing stays airy and story-led. Automation buyers need contrast, legibility at night, and less chrome
                  between them and the facts. We ship this “control plane” skin only on{" "}
                  <span className="font-mono text-xs text-primary">/automation</span> so your team instantly knows they’re
                  in specs mode — not brand story mode.
                </p>
                <ul className="mt-8 space-y-4">
                  {[
                    "Teal signal colour reads faster on dark surfaces than multi-hue gradients.",
                    "DM Sans tightens UI density without sacrificing accessibility on small laptops.",
                    "Cards use inset highlights + blur so long comparisons feel less fatiguing.",
                  ].map((line) => (
                    <li key={line} className="flex gap-3 text-sm text-muted-foreground">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="automation-panel p-6 md:p-8">
                <h3 className="text-lg font-semibold">From fragmented stack → single graph</h3>
                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                  <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      <XCircle className="h-3.5 w-3.5 text-destructive" /> Legacy pattern
                    </div>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      {comparison.legacy.map((x) => (
                        <li key={x}>– {x}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary">
                      <Check className="h-3.5 w-3.5" /> Gen 2 pattern
                    </div>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      {comparison.gen2.map((x) => (
                        <li key={x}>– {x}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <Button variant="link" className="mt-6 h-auto p-0 text-primary" asChild>
                  <a href="#rollout" className="inline-flex items-center gap-1">
                    See how rollout is sequenced <ArrowRight className="h-4 w-4" />
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Bento + grid tools */}
        <section id="automation-tools" className="border-y border-border/80 bg-muted/15 py-16 md:py-20">
          <div className="container">
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary">Module catalogue</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight md:text-4xl">Everything in Generation 2</h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                Mix and match by tier — below is the full surface area so procurement can map line items to internal owners
                (RevOps, IT, field, credit).
              </p>
            </div>

            <div className="mb-10 grid gap-4 md:grid-cols-12 md:grid-rows-[minmax(0,1fr)]">
              <div className="automation-panel flex flex-col justify-between p-6 md:col-span-7 md:min-h-[280px] md:p-8">
                <div>
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
                    <MessageSquare className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold">WhatsApp as a system of record</h3>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
                    Not “a chat widget” — templated broadcasts, CSW-aware bots, agent workspaces, audit exports and partner
                    sandboxes. Everything feeds the same timeline as voice and field events.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                  {["Templates", "CSW", "Broadcasts", "Inbox SLAs", "Partner RBAC"].map((tag) => (
                    <span key={tag} className="rounded-full border border-border/80 bg-background/40 px-3 py-1 text-xs font-medium text-muted-foreground">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <div className="grid gap-4 md:col-span-5">
                <div className="automation-panel flex gap-4 p-5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Autodialer & voice QA</h3>
                    <p className="mt-1 text-sm text-muted-foreground">Preview / progressive modes, wrap codes, recordings & TL sampling.</p>
                  </div>
                </div>
                <div className="automation-panel flex gap-4 p-5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                    <MapPinned className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Dristi X field proofs</h3>
                    <p className="mt-1 text-sm text-muted-foreground">Routes, geofences and visit evidence synced to CRM in near real time.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {automationTools.slice(3).map((t, i) => (
                <motion.div
                  key={t.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.03 }}
                  className="automation-panel p-5 transition-colors hover:border-primary/30"
                >
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/12 text-primary">
                    <t.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold">{t.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Rollout */}
        <section id="rollout" className="py-16 md:py-20">
          <div className="container">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <h2 className="text-2xl font-bold md:text-3xl">Rollout rhythm</h2>
              <p className="mt-3 text-sm text-muted-foreground md:text-base">
                Four explicit gates so IT, legal and rev ops stay aligned — no “big bang” unless you truly want one.
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {rollout.map((r, i) => (
                <motion.div
                  key={r.step}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="relative rounded-2xl border border-border/80 bg-card/50 p-6 pt-10"
                >
                  <span className="absolute left-6 top-0 -translate-y-1/2 rounded-full border border-primary/40 bg-primary/15 px-3 py-1 font-mono text-xs font-bold text-primary">
                    {r.step}
                  </span>
                  <h3 className="font-semibold">{r.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{r.body}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Industries */}
        <section className="border-y border-border/80 bg-muted/15 py-16 md:py-20">
          <div className="container max-w-4xl">
            <h2 className="text-center text-2xl font-bold md:text-3xl">Automation by industry</h2>
            <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-muted-foreground md:text-base">
              Same engine — different default playbooks. Switch tabs to read how we usually wire the first 30 days.
            </p>
            <Tabs defaultValue="auto" className="mt-10 w-full">
              <TabsList className="mx-auto grid h-auto w-full max-w-lg grid-cols-3 gap-1 bg-muted/40 p-1">
                {industries.map((ind) => (
                  <TabsTrigger key={ind.id} value={ind.id} className="text-xs sm:text-sm">
                    {ind.label}
                  </TabsTrigger>
                ))}
              </TabsList>
              {industries.map((ind) => (
                <TabsContent key={ind.id} value={ind.id} className="mt-8 rounded-2xl border border-border/80 bg-card/60 p-6 md:p-8">
                  <h3 className="text-lg font-semibold text-foreground">{ind.headline}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">{ind.body}</p>
                  <ul className="mt-5 grid gap-2 sm:grid-cols-3">
                    {ind.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2 rounded-lg border border-border/60 bg-background/30 px-3 py-2 text-xs text-muted-foreground sm:text-sm">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </TabsContent>
              ))}
            </Tabs>
          </div>
        </section>

        {/* Security */}
        <section className="py-16 md:py-20">
          <div className="container">
            <div className="mx-auto mb-10 max-w-2xl text-center">
              <h2 className="text-2xl font-bold md:text-3xl">Security & governance</h2>
              <p className="mt-3 text-sm text-muted-foreground">
                The boring stuff, front and centre — because procurement will ask before they ask about AI sparkle.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {securityItems.map((s) => (
                <div key={s.title} className="automation-panel p-5">
                  <s.icon className="h-5 w-5 text-primary" />
                  <h3 className="mt-3 font-semibold">{s.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Add-on */}
        <section className="border-t border-border/80 bg-muted/10 py-12 md:py-14">
          <div className="container">
            <div className="automation-panel flex flex-col gap-6 border-primary/25 bg-gradient-to-br from-primary/10 via-card to-card p-6 md:flex-row md:items-center md:justify-between md:p-8">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">Add-on</p>
                <h3 className="mt-2 text-xl font-bold">Control tower & executive dashboards</h3>
                <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                  Cross-brand KPIs, funnel forensics and anomaly alerts on top of raw automation logs — optional +₹2,500 /
                  month per org (not per user) when bundled with Pro or Enterprise.
                </p>
              </div>
              <Button variant="outline" className="shrink-0 border-primary/40 bg-background/30" asChild>
                <a href="/#contact">Request add-on sheet</a>
              </Button>
            </div>
          </div>
        </section>

        {/* Terminology */}
        <section className="py-16 md:py-20">
          <div className="container max-w-6xl">
            <h2 className="text-center text-2xl font-bold md:text-3xl">Important terminology</h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-sm text-muted-foreground">
              Six definitions your legal + finance partners usually ask for in the first meeting.
            </p>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {terminologies.map((t) => (
                <div key={t.title} className="automation-panel p-5">
                  <h3 className="font-semibold">{t.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="border-t border-border/80 bg-muted/15 py-16 md:py-20">
          <div className="container max-w-2xl">
            <h2 className="text-center text-2xl font-bold md:text-3xl">Frequently asked questions</h2>
            <Accordion type="single" collapsible className="mt-8 w-full">
              {faqs.map((item, i) => (
                <AccordionItem key={item.q} value={`item-${i}`} className="border-border/60">
                  <AccordionTrigger className="text-left text-sm hover:no-underline md:text-base">{item.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">{item.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* CTA */}
        <section className="py-14 md:py-20">
          <div className="container">
            <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-gradient-to-br from-primary/15 via-card to-card p-8 md:p-12">
              <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
              <div className="relative flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
                <div className="max-w-xl">
                  <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">Ship automations your team will actually run</h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">
                    Send your current vendor list + sample reports. We’ll return a phased map (week-by-week), risk notes,
                    and a realistic operating budget including channel pass-throughs.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Button variant="hero" size="lg" asChild>
                    <Link to="/#contact">Book working session</Link>
                  </Button>
                  <Button variant="outline" size="lg" className="border-border/80 bg-background/40" asChild>
                    <Link to="/">Return to marketing site</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
  );
};

export default AutomationHome;

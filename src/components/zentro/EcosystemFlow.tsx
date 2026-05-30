import { motion } from "framer-motion";
import {
  Target,
  Megaphone,
  Workflow,
  Bot,
  PhoneCall,
  MapPin,
  Trophy,
  ShieldCheck,
  LayoutDashboard,
  BarChart3,
  Repeat,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

type Step = {
  label: string;
  note: string;
  icon: LucideIcon;
  tone: string; // tailwind text color
  glow: string; // tailwind bg color (low opacity)
};

const steps: Step[] = [
  { label: "Lead Generated", note: "Inbound or outbound",      icon: Target,          tone: "text-sky-400",    glow: "bg-sky-500/20" },
  { label: "ZentroADS",      note: "Performance marketing",    icon: Megaphone,       tone: "text-pink-400",   glow: "bg-pink-500/20" },
  { label: "ZentroFlow",     note: "Lead engagement engine",   icon: Workflow,        tone: "text-violet-400", glow: "bg-violet-500/20" },
  { label: "ZentroBOT",      note: "WhatsApp automation",      icon: Bot,             tone: "text-emerald-400",glow: "bg-emerald-500/20" },
  { label: "ZentroDIAL",     note: "AI calling & follow-up",   icon: PhoneCall,       tone: "text-amber-400",  glow: "bg-amber-500/20" },
  { label: "ZentroTRACK",    note: "Field team execution",     icon: MapPin,          tone: "text-orange-400", glow: "bg-orange-500/20" },
  { label: "Sales Closure",  note: "Deal won",                 icon: Trophy,          tone: "text-yellow-400", glow: "bg-yellow-500/20" },
  { label: "ZentroSURE",     note: "Inspection & certification", icon: ShieldCheck,   tone: "text-teal-400",   glow: "bg-teal-500/20" },
  { label: "ZentroOS",       note: "ERP · CRM · DMS",          icon: LayoutDashboard, tone: "text-indigo-400", glow: "bg-indigo-500/20" },
  { label: "ZentroSIGHT",    note: "Analytics & intelligence", icon: BarChart3,       tone: "text-fuchsia-400",glow: "bg-fuchsia-500/20" },
  { label: "Repeat Sale",    note: "Lifecycle loop",           icon: Repeat,          tone: "text-rose-400",   glow: "bg-rose-500/20" },
];

export const EcosystemFlow = () => (
  <section className="py-24 md:py-32 bg-background relative overflow-hidden">
    {/* Ambient glows */}
    <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[40rem] h-[40rem] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
    <div className="absolute bottom-0 right-1/4 w-[30rem] h-[30rem] bg-brand-purple/10 rounded-full blur-[120px] pointer-events-none" />

    {/* Grid texture */}
    <div
      className="absolute inset-0 opacity-[0.03] pointer-events-none"
      style={{
        backgroundImage:
          "linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)",
        backgroundSize: "44px 44px",
      }}
    />

    <div className="container relative">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center max-w-2xl mx-auto mb-16"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-5">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          <span className="text-xs uppercase tracking-widest text-primary font-bold">
            How It Works
          </span>
        </div>
        <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight">
          The connected{" "}
          <span className="gradient-brand-text">ecosystem flow</span>
        </h2>
        <p className="text-muted-foreground text-lg mt-4">
          From the first click to a repeat sale — every step is choreographed.
        </p>
      </motion.div>

      <div className="relative max-w-3xl mx-auto">
        {/* Vertical animated rail */}
        <div className="absolute left-1/2 -translate-x-1/2 md:left-[28px] md:translate-x-0 top-0 bottom-0 w-px overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/30 to-transparent" />
          <motion.div
            initial={{ y: "-100%" }}
            whileInView={{ y: "100%" }}
            viewport={{ once: true }}
            transition={{ duration: 3, ease: "easeInOut" }}
            className="absolute inset-x-0 h-32 bg-gradient-to-b from-transparent via-primary to-transparent"
          />
        </div>

        <ol className="space-y-4 md:space-y-5">
          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.li
                key={s.label}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ delay: i * 0.05, type: "spring", stiffness: 120, damping: 18 }}
                className="relative pl-16 md:pl-20 group"
              >
                {/* Node */}
                <div className="absolute left-1/2 -translate-x-1/2 md:left-0 md:translate-x-0 top-1/2 -translate-y-1/2 md:top-3 md:translate-y-0">
                  <div className="relative">
                    <div className={`absolute -inset-2 rounded-2xl ${s.glow} blur-lg opacity-0 group-hover:opacity-100 transition-opacity`} />
                    <div className="relative h-14 w-14 rounded-2xl bg-card border border-border shadow-card flex items-center justify-center transition-all duration-300 group-hover:-rotate-6 group-hover:scale-110 group-hover:border-primary/40">
                      <Icon className={`h-6 w-6 ${s.tone}`} />
                    </div>
                    <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                      <span className={`absolute inline-flex h-full w-full rounded-full ${s.glow} opacity-75 animate-ping`} />
                      <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${s.glow} ring-2 ring-background`} />
                    </span>
                  </div>
                </div>

                {/* Card */}
                <div className="ml-0 md:ml-2 rounded-xl border border-border bg-card/80 backdrop-blur px-5 py-4 shadow-soft flex items-center justify-between gap-4 transition-all duration-300 group-hover:border-primary/40 group-hover:shadow-elegant group-hover:-translate-y-0.5">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-mono font-bold text-muted-foreground/60 tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="font-bold text-base">{s.label}</span>
                  </div>
                  <span className="text-xs text-muted-foreground text-right">
                    {s.note}
                  </span>
                </div>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </div>
  </section>
);

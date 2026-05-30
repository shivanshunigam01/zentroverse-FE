import { motion } from "framer-motion";
import {
  UserPlus,
  Bot,
  ClipboardCheck,
  Database,
  Store,
  Users,
  Wrench,
  TrendingUp,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";

type Step = {
  label: string;
  desc: string;
  Icon: LucideIcon;
};

const steps: Step[] = [
  { label: "Lead",          desc: "Capture &\nqualify leads",       Icon: UserPlus },
  { label: "AI Engagement", desc: "Engage smarter\nwith AI",        Icon: Bot },
  { label: "Inspection",    desc: "Schedule &\nmanage inspection",  Icon: ClipboardCheck },
  { label: "CRM",           desc: "Streamline &\nfollow up",        Icon: Database },
  { label: "Dealer",        desc: "Empower your\ndealer network",   Icon: Store },
  { label: "Customer",      desc: "Deliver great\nexperiences",     Icon: Users },
  { label: "Service",       desc: "Provide reliable\nservice",      Icon: Wrench },
  { label: "Upgrade",       desc: "Drive upgrades\n& more value",   Icon: TrendingUp },
];

function StepCard({ step, index }: { step: Step; index: number }) {
  const { label, desc, Icon } = step;
  const num = String(index + 1).padStart(2, "0");

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ delay: index * 0.06, duration: 0.5, ease: "easeOut" }}
      whileHover={{ y: -4 }}
      className="relative flex flex-col items-center w-[150px] shrink-0"
    >
      {/* Icon badge */}
      <div className="relative z-10 -mb-7">
        <div className="absolute inset-0 rounded-full bg-blue-400/30 blur-xl" />
        <div className="relative h-16 w-16 rounded-full bg-white p-1.5 shadow-[0_10px_25px_-8px_rgba(37,99,235,0.45)] ring-1 ring-blue-100">
          <div className="flex h-full w-full items-center justify-center rounded-full bg-[linear-gradient(160deg,#60a5fa_0%,#2563eb_55%,#1d4ed8_100%)]">
            <Icon className="h-7 w-7 text-white" strokeWidth={2.25} />
          </div>
        </div>
      </div>

      {/* Card */}
      <div className="w-full rounded-2xl bg-white pt-10 pb-8 px-3 text-center border border-blue-100/70 shadow-[0_15px_40px_-25px_rgba(37,99,235,0.4)]">
        <h3 className="text-[15px] font-bold text-blue-900">{label}</h3>
        <p className="mt-1.5 text-xs leading-snug text-slate-500 whitespace-pre-line">
          {desc}
        </p>
      </div>

      {/* Number pill */}
      <div className="relative -mt-4 z-10 h-7 w-7 rounded-full bg-[linear-gradient(160deg,#3b82f6,#1d4ed8)] text-white text-[11px] font-bold flex items-center justify-center shadow-md ring-2 ring-white">
        {num}
      </div>
    </motion.div>
  );
}

function Arrow() {
  return (
    <ChevronRight
      className="h-5 w-5 shrink-0 text-blue-500/70 self-center"
      strokeWidth={3}
    />
  );
}

export default function EcosystemFlow() {
  return (
    <section className="relative w-full py-16 md:py-20 px-4 bg-white">
      <div className="relative max-w-7xl mx-auto rounded-[2rem] border border-blue-100/70 bg-gradient-to-br from-white via-blue-50/40 to-white shadow-[0_30px_80px_-40px_rgba(37,99,235,0.25)] px-6 md:px-10 py-12 md:py-16 overflow-hidden">
        {/* corner dot decor */}
        <div
          aria-hidden
          className="pointer-events-none absolute top-8 left-8 h-16 w-16 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(59,130,246,0.4) 1px, transparent 0)",
            backgroundSize: "10px 10px",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-8 right-8 h-16 w-16 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(59,130,246,0.4) 1px, transparent 0)",
            backgroundSize: "10px 10px",
          }}
        />
        {/* wave decor */}
        <svg
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-0 right-0 w-full h-24 text-blue-200/40"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
        >
          <path
            d="M0,60 C300,120 600,0 900,60 C1050,90 1150,40 1200,60 L1200,120 L0,120 Z"
            fill="currentColor"
          />
        </svg>

        {/* Eyebrow */}
        <div className="relative flex items-center justify-center gap-3 mb-5">
          <span className="h-px w-10 bg-blue-300/70" />
          <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-100">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            <p className="text-[11px] tracking-[0.35em] font-bold text-blue-700 uppercase">
              The Zentroverse Flow
            </p>
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
          </div>
          <span className="h-px w-10 bg-blue-300/70" />
        </div>

        <h2 className="relative text-center text-3xl md:text-4xl font-bold tracking-tight text-blue-950">
          Your Complete Growth Journey
        </h2>
        <p className="relative mt-3 text-center text-sm md:text-base text-slate-500 max-w-2xl mx-auto">
          From lead generation to customer loyalty — we power every step of the way.
        </p>

        {/* Steps — horizontal scroll on small screens */}
        <div className="relative mt-14 overflow-x-auto pb-2 -mx-2 px-2 scrollbar-thin">
          <div className="flex items-start justify-center gap-2 md:gap-3 min-w-max mx-auto">
            {steps.map((step, i) => (
              <div key={step.label} className="flex items-start gap-1 md:gap-2">
                <StepCard step={step} index={i} />
                {i !== steps.length - 1 && (
                  <div className="pt-12">
                    <Arrow />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

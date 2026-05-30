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
  ArrowRight,
  type LucideIcon,
} from "lucide-react";

type FlowItem = { label: string; Icon: LucideIcon };

const row1: FlowItem[] = [
  { label: "Lead", Icon: UserPlus },
  { label: "AI Engagement", Icon: Bot },
  { label: "Inspection", Icon: ClipboardCheck },
  { label: "CRM", Icon: Database },
  { label: "Dealer", Icon: Store },
];

const row2: FlowItem[] = [
  { label: "Customer", Icon: Users },
  { label: "Service", Icon: Wrench },
  { label: "Upgrade", Icon: TrendingUp },
];

function Pill({ item, index }: { item: FlowItem; index: number }) {
  const { label, Icon } = item;
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: index * 0.07, duration: 0.45, ease: "easeOut" }}
      whileHover={{ y: -3, scale: 1.04 }}
      className="group relative flex items-center gap-2.5 rounded-full px-5 py-3 text-white font-semibold text-sm md:text-[15px] shadow-[0_10px_30px_-10px_rgba(37,99,235,0.55)] bg-[linear-gradient(135deg,#6366f1_0%,#3b82f6_45%,#1d4ed8_100%)] ring-1 ring-white/20"
    >
      <span className="absolute inset-0 rounded-full bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
      <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm">
        <Icon className="h-4 w-4 text-white" strokeWidth={2.25} />
      </span>
      <span className="relative whitespace-nowrap">{label}</span>
    </motion.div>
  );
}

function Arrow() {
  return (
    <ArrowRight
      className="h-5 w-5 shrink-0 text-blue-400/80"
      strokeWidth={2.25}
    />
  );
}

function FlowRow({ items, offset = 0 }: { items: FlowItem[]; offset?: number }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-3 md:gap-x-4">
      {items.map((item, i) => (
        <div key={item.label} className="flex items-center gap-3 md:gap-4">
          <Pill item={item} index={offset + i} />
          {i !== items.length - 1 && <Arrow />}
        </div>
      ))}
      {/* trailing arrow on row 1 only */}
      {offset === 0 && <Arrow />}
    </div>
  );
}

export default function EcosystemFlow() {
  return (
    <section className="relative w-full py-16 md:py-20 px-4 bg-gradient-to-b from-white via-blue-50/40 to-white">
      {/* subtle dotted decor */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.4]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(59,130,246,0.18) 1px, transparent 0)",
          backgroundSize: "28px 28px",
          maskImage:
            "radial-gradient(ellipse at center, black 40%, transparent 75%)",
        }}
      />

      <div className="relative max-w-6xl mx-auto rounded-[2rem] border border-blue-100/80 bg-white/70 backdrop-blur-sm shadow-[0_30px_80px_-40px_rgba(37,99,235,0.35)] px-6 md:px-10 py-10 md:py-14">
        {/* eyebrow */}
        <div className="flex items-center justify-center gap-3 mb-4">
          <span className="h-px w-8 bg-blue-300/70" />
          <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
          <p className="text-[11px] md:text-xs tracking-[0.35em] font-bold text-blue-700 uppercase">
            The Zentroverse Flow
          </p>
          <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
          <span className="h-px w-8 bg-blue-300/70" />
        </div>

        <h2 className="text-center text-3xl md:text-4xl font-bold tracking-tight text-slate-900">
          Your Complete Growth Journey
        </h2>
        <p className="mt-3 text-center text-sm md:text-base text-slate-500 max-w-2xl mx-auto">
          From lead generation to customer loyalty — we power every step of the way.
        </p>

        <div className="mt-10 md:mt-12 space-y-5 md:space-y-6">
          <FlowRow items={row1} />
          <FlowRow items={row2} offset={row1.length} />
        </div>
      </div>
    </section>
  );
}

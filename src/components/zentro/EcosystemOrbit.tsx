import { motion } from "framer-motion";
import { useState } from "react";
import { Sparkle } from "lucide-react";
import { ZENTRO_PRODUCTS } from "@/data/zentroProducts";

// Per-product accent (gradient + solid) — matches the visual reference.
const ACCENTS: Record<
  string,
  { from: string; to: string; solid: string; tw: string }
> = {
  zentroflow:  { from: "#60a5fa", to: "#2563eb", solid: "#2563eb", tw: "text-blue-600"    },
  zentrobot:   { from: "#5eead4", to: "#0d9488", solid: "#14b8a6", tw: "text-teal-600"    },
  zentrodial:  { from: "#60a5fa", to: "#1d4ed8", solid: "#2563eb", tw: "text-blue-600"    },
  zentrotrack: { from: "#a78bfa", to: "#7c3aed", solid: "#7c3aed", tw: "text-violet-600"  },
  zentrosure:  { from: "#fbbf24", to: "#f97316", solid: "#f97316", tw: "text-orange-500"  },
  zentroos:    { from: "#60a5fa", to: "#2563eb", solid: "#2563eb", tw: "text-blue-600"    },
  zentroads:   { from: "#f9a8d4", to: "#db2777", solid: "#ec4899", tw: "text-pink-500"    },
  zentrodeal:  { from: "#86efac", to: "#16a34a", solid: "#22c55e", tw: "text-green-600"   },
  zentrosight: { from: "#c4b5fd", to: "#6d28d9", solid: "#7c3aed", tw: "text-violet-600"  },
};

const splitName = (name: string) => {
  const m = name.match(/^(Zentro)(.+)$/i);
  if (!m) return { head: name, tail: "" };
  return { head: m[1], tail: m[2].toUpperCase() };
};

const RADIUS = 320;

export const EcosystemOrbit = () => {
  const [active, setActive] = useState<number | null>(null);
  const products = ZENTRO_PRODUCTS.slice(0, 9);

  return (
    <section className="relative overflow-hidden py-20 md:py-28 bg-gradient-to-b from-white via-blue-50/40 to-white">
      {/* ambient blurs */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[700px] w-[900px] rounded-full bg-[radial-gradient(closest-side,rgba(139,92,246,0.16),transparent_70%)]" />
        <div className="absolute top-10 left-10 h-[300px] w-[300px] rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.12),transparent_70%)]" />
      </div>

      {/* corner dot decor */}
      {[
        "top-24 left-6",
        "top-40 right-10",
        "bottom-24 left-10",
        "bottom-32 right-6",
      ].map((pos, i) => (
        <div
          key={i}
          aria-hidden
          className={`pointer-events-none absolute ${pos} h-14 w-14 opacity-50`}
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(99,102,241,0.45) 1px, transparent 0)",
            backgroundSize: "10px 10px",
          }}
        />
      ))}

      <div className="container relative">
        {/* === Header === */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-white/80 backdrop-blur border border-blue-100 shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            <span className="text-[11px] tracking-[0.35em] font-bold text-blue-700 uppercase">
              The Zentroverse Ecosystem
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
          </div>

          <h2 className="mt-6 text-4xl md:text-6xl font-bold tracking-tight leading-[1.02]">
            <span className="text-slate-900">One Universe.</span>{" "}
            <span className="bg-clip-text text-transparent bg-[linear-gradient(120deg,#2563eb,#6366f1_45%,#a855f7)]">
              Nine Products.
            </span>
          </h2>

          <p className="mt-5 text-base md:text-lg text-slate-500">
            Hover or tap any product to explore how it powers the Zentroverse ecosystem.
          </p>
          <div className="mx-auto mt-3 h-[3px] w-20 rounded-full bg-[linear-gradient(90deg,#2563eb,#a855f7)]" />
        </motion.div>

        {/* === Orbit (desktop) === */}
        <div className="hidden md:block relative mx-auto mt-16 h-[820px] w-[820px] max-w-full">
          {/* faint orbit rings */}
          <div className="absolute inset-10 rounded-full border border-blue-100/80" />
          <div className="absolute inset-24 rounded-full border border-blue-100/60" />
          <div className="absolute inset-40 rounded-full border border-indigo-100/60" />

          {/* SVG connectors */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="-410 -410 820 820"
          >
            {products.map((p, i) => {
              const angle = (i / products.length) * Math.PI * 2 - Math.PI / 2;
              const x = Math.cos(angle) * RADIUS;
              const y = Math.sin(angle) * RADIUS;
              const isActive = active === i;
              const c = ACCENTS[p.key]?.solid ?? "#6366f1";
              return (
                <g key={p.key}>
                  <line
                    x1={0}
                    y1={0}
                    x2={x}
                    y2={y}
                    stroke={isActive ? c : "#c7d2fe"}
                    strokeWidth={isActive ? 1.4 : 0.9}
                    strokeDasharray="3 5"
                    opacity={isActive ? 0.9 : 0.55}
                    style={{ transition: "all 0.3s ease" }}
                  />
                  {/* connector glow dot near core */}
                  <circle cx={Math.cos(angle) * 110} cy={Math.sin(angle) * 110} r={3} fill={c} opacity={isActive ? 1 : 0.6} />
                </g>
              );
            })}
          </svg>

          {/* === Core sphere === */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="relative">
              {/* outer halo */}
              <motion.div
                className="absolute -inset-20 rounded-full"
                style={{
                  background:
                    "radial-gradient(closest-side, rgba(168,85,247,0.45), rgba(99,102,241,0.2) 50%, transparent 75%)",
                  filter: "blur(20px)",
                }}
                animate={{ scale: [1, 1.12, 1], opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              />
              {/* outer ring */}
              <div className="absolute inset-0 rounded-full border-[3px] border-white/80 shadow-[0_0_40px_-5px_rgba(168,85,247,0.6)]" />
              {/* pulse rings */}
              {[0, 1].map((i) => (
                <motion.div
                  key={i}
                  className="absolute inset-0 rounded-full border border-violet-300/60"
                  animate={{ scale: [1, 1.6], opacity: [0.5, 0] }}
                  transition={{ duration: 3, repeat: Infinity, delay: i * 1.2, ease: "easeOut" }}
                />
              ))}

              {/* sphere */}
              <div className="relative h-[260px] w-[260px] rounded-full p-[2px] bg-[conic-gradient(from_0deg,#3b82f6,#6366f1,#a855f7,#3b82f6)] shadow-[0_30px_60px_-15px_rgba(139,92,246,0.55)]">
                <div
                  className="h-full w-full rounded-full flex flex-col items-center justify-center text-white relative overflow-hidden"
                  style={{
                    background:
                      "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.45), transparent 35%), linear-gradient(140deg,#1e3a8a 0%,#4338ca 45%,#7e22ce 100%)",
                  }}
                >
                  {/* sparkle particles */}
                  {Array.from({ length: 10 }).map((_, i) => (
                    <motion.span
                      key={i}
                      className="absolute h-1 w-1 rounded-full bg-white"
                      style={{
                        left: `${15 + ((i * 73) % 70)}%`,
                        top: `${10 + ((i * 41) % 80)}%`,
                      }}
                      animate={{ opacity: [0.2, 1, 0.2], scale: [1, 1.6, 1] }}
                      transition={{ duration: 2 + (i % 3), repeat: Infinity, delay: i * 0.15 }}
                    />
                  ))}
                  <Sparkle className="h-8 w-8 mb-3 text-white drop-shadow-lg" strokeWidth={2.5} />
                  <span className="text-2xl font-bold tracking-tight">Zentroverse</span>
                  <span className="mt-1 text-[11px] tracking-[0.5em] text-white/85 font-semibold">CORE</span>
                </div>
              </div>
            </div>
          </div>

          {/* === Product cards === */}
          {products.map((p, i) => {
            const angle = (i / products.length) * Math.PI * 2 - Math.PI / 2;
            const x = Math.cos(angle) * RADIUS;
            const y = Math.sin(angle) * RADIUS;
            const accent = ACCENTS[p.key];
            const Icon = p.icon;
            const { head, tail } = splitName(p.name);
            const isActive = active === i;

            return (
              <motion.div
                key={p.key}
                className="absolute top-1/2 left-1/2"
                style={{
                  transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
                }}
                initial={{ opacity: 0, scale: 0.7 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 + i * 0.05, duration: 0.5 }}
                onHoverStart={() => setActive(i)}
                onHoverEnd={() => setActive(null)}
                onClick={() => setActive(active === i ? null : i)}
              >
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{
                    duration: 5 + (i % 3),
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: i * 0.2,
                  }}
                  whileHover={{ scale: 1.05 }}
                  className="relative w-[180px] cursor-pointer flex flex-col items-center"
                >
                  {/* Floating icon badge */}
                  <div className="relative z-10 -mb-7">
                    <div
                      className="absolute -inset-3 rounded-full blur-xl opacity-60"
                      style={{ background: accent.solid }}
                    />
                    <div
                      className="relative h-14 w-14 rounded-full flex items-center justify-center shadow-[0_10px_25px_-8px_rgba(0,0,0,0.25)] ring-4 ring-white/80"
                      style={{
                        background: `linear-gradient(140deg, ${accent.from}, ${accent.to})`,
                      }}
                    >
                      <Icon className="h-6 w-6 text-white" strokeWidth={2.25} />
                    </div>
                  </div>

                  {/* Card */}
                  <div
                    className={`w-full rounded-2xl bg-white/90 backdrop-blur-xl border pt-10 pb-5 px-4 text-center shadow-[0_15px_40px_-20px_rgba(99,102,241,0.45)] transition-all ${
                      isActive ? "border-white shadow-[0_20px_50px_-15px_rgba(99,102,241,0.55)]" : "border-white/70"
                    }`}
                  >
                    <h3 className="text-[15px] font-bold leading-tight">
                      <span className="text-slate-900">{head}</span>
                      <span className={accent.tw}>{tail}</span>
                    </h3>
                    <p className="mt-1.5 text-[11.5px] text-slate-500 leading-snug">
                      {p.description}
                    </p>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>

        {/* === Mobile === */}
        <div className="md:hidden mt-12 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {products.map((p, i) => {
            const accent = ACCENTS[p.key];
            const Icon = p.icon;
            const { head, tail } = splitName(p.name);
            return (
              <motion.div
                key={p.key}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05, duration: 0.4 }}
                className="relative flex flex-col items-center"
              >
                <div className="relative z-10 -mb-7">
                  <div
                    className="absolute -inset-3 rounded-full blur-xl opacity-60"
                    style={{ background: accent.solid }}
                  />
                  <div
                    className="relative h-14 w-14 rounded-full flex items-center justify-center shadow-lg ring-4 ring-white"
                    style={{ background: `linear-gradient(140deg, ${accent.from}, ${accent.to})` }}
                  >
                    <Icon className="h-6 w-6 text-white" strokeWidth={2.25} />
                  </div>
                </div>
                <div className="w-full rounded-2xl bg-white border border-white/70 pt-10 pb-5 px-4 text-center shadow-[0_15px_40px_-20px_rgba(99,102,241,0.4)]">
                  <h3 className="text-[15px] font-bold">
                    <span className="text-slate-900">{head}</span>
                    <span className={accent.tw}>{tail}</span>
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-500 leading-snug">
                    {p.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default EcosystemOrbit;

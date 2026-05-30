import { motion } from "framer-motion";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import { ZENTRO_PRODUCTS } from "@/data/zentroProducts";

const RADIUS_DESKTOP = 280;

export const EcosystemOrbit = () => {
  const [active, setActive] = useState<number | null>(null);
  const products = ZENTRO_PRODUCTS.slice(0, 9);

  return (
    <section className="relative overflow-hidden py-24 md:py-32 bg-white">
      {/* === Background layers === */}
      {/* mesh gradient */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(99,102,241,0.18),transparent_70%)]" />
        <div className="absolute top-1/3 -left-40 h-[500px] w-[500px] rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.18),transparent_70%)]" />
        <div className="absolute bottom-0 right-0 h-[500px] w-[500px] rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.16),transparent_70%)]" />
      </div>

      {/* grid texture */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(15,23,42,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.05) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 80%)",
        }}
      />

      {/* floating particles */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {Array.from({ length: 18 }).map((_, i) => (
          <motion.span
            key={i}
            className="absolute h-1 w-1 rounded-full bg-blue-400/60"
            style={{
              left: `${(i * 53) % 100}%`,
              top: `${(i * 37) % 100}%`,
            }}
            animate={{
              y: [0, -20, 0],
              opacity: [0.2, 0.8, 0.2],
            }}
            transition={{
              duration: 4 + (i % 5),
              repeat: Infinity,
              delay: i * 0.2,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      <div className="container relative">
        {/* === Header === */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-100 mb-6">
            <Sparkles className="h-3.5 w-3.5 text-blue-600" />
            <span className="text-[11px] tracking-[0.3em] font-bold text-blue-700 uppercase">
              The Ecosystem
            </span>
          </div>

          <h2 className="text-4xl md:text-6xl font-bold tracking-tight leading-[1.05]">
            <span className="text-slate-900">One Universe. </span>
            <span className="bg-clip-text text-transparent bg-[linear-gradient(120deg,#3b82f6,#6366f1_45%,#a855f7)]">
              Nine Products.
            </span>
          </h2>

          <p className="mt-5 text-base md:text-lg text-slate-500">
            Hover or tap any product to explore how it powers the Zentroverse ecosystem.
          </p>
        </motion.div>

        {/* === Orbit (desktop / tablet) === */}
        <div className="hidden md:block relative mx-auto mt-20 h-[720px] w-[720px] max-w-full">
          {/* glow halo */}
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(closest-side,rgba(99,102,241,0.18),transparent_70%)]" />

          {/* orbit rings */}
          <motion.div
            className="absolute inset-12 rounded-full border border-blue-200/60"
            animate={{ rotate: 360 }}
            transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
            style={{
              borderStyle: "dashed",
            }}
          />
          <motion.div
            className="absolute inset-28 rounded-full border border-indigo-200/40"
            animate={{ rotate: -360 }}
            transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
          />

          {/* connecting lines */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="-360 -360 720 720"
          >
            <defs>
              <linearGradient id="orbitLine" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#a855f7" stopOpacity="0.15" />
              </linearGradient>
            </defs>
            {products.map((_, i) => {
              const angle = (i / products.length) * Math.PI * 2 - Math.PI / 2;
              const x = Math.cos(angle) * RADIUS_DESKTOP;
              const y = Math.sin(angle) * RADIUS_DESKTOP;
              const isActive = active === i;
              return (
                <line
                  key={i}
                  x1={0}
                  y1={0}
                  x2={x}
                  y2={y}
                  stroke="url(#orbitLine)"
                  strokeWidth={isActive ? 1.5 : 0.8}
                  opacity={isActive ? 0.9 : 0.35}
                  strokeDasharray="4 6"
                  style={{ transition: "all 0.3s ease" }}
                />
              );
            })}
          </svg>

          {/* === Core === */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="relative">
              {/* outer glow */}
              <motion.div
                className="absolute -inset-12 rounded-full bg-[radial-gradient(closest-side,rgba(99,102,241,0.6),transparent_70%)] blur-2xl"
                animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0.9, 0.6] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />
              {/* pulse rings */}
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="absolute inset-0 rounded-full border border-indigo-400/40"
                  animate={{ scale: [1, 1.8], opacity: [0.5, 0] }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    delay: i * 1,
                    ease: "easeOut",
                  }}
                />
              ))}
              {/* core disk */}
              <div className="relative h-40 w-40 rounded-full bg-[conic-gradient(from_0deg,#3b82f6,#6366f1,#a855f7,#3b82f6)] p-[2px] shadow-[0_0_60px_-10px_rgba(99,102,241,0.7)]">
                <div className="h-full w-full rounded-full bg-[linear-gradient(135deg,#1e3a8a,#312e81_45%,#581c87)] backdrop-blur-xl flex flex-col items-center justify-center text-white">
                  <span className="text-base font-bold tracking-tight">
                    Zentroverse
                  </span>
                  <span className="mt-0.5 text-[10px] tracking-[0.4em] text-blue-200/90 font-semibold">
                    CORE
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* === Product nodes === */}
          {products.map((p, i) => {
            const angle = (i / products.length) * Math.PI * 2 - Math.PI / 2;
            const x = Math.cos(angle) * RADIUS_DESKTOP;
            const y = Math.sin(angle) * RADIUS_DESKTOP;
            const Icon = p.icon;
            const isActive = active === i;

            return (
              <motion.div
                key={p.key}
                className="absolute top-1/2 left-1/2"
                style={{
                  transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
                }}
                initial={{ opacity: 0, scale: 0.6 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 + i * 0.06, duration: 0.5 }}
                onHoverStart={() => setActive(i)}
                onHoverEnd={() => setActive(null)}
                onClick={() => setActive(active === i ? null : i)}
              >
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{
                    duration: 4 + (i % 3),
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: i * 0.2,
                  }}
                  whileHover={{ scale: 1.06, y: -10 }}
                  className="relative w-[170px] cursor-pointer"
                >
                  {/* animated gradient border */}
                  <div
                    className={`absolute -inset-[1.5px] rounded-2xl bg-[conic-gradient(from_0deg,#3b82f6,#a855f7,#6366f1,#3b82f6)] opacity-60 blur-[1px] transition-opacity ${
                      isActive ? "opacity-100" : "group-hover:opacity-80"
                    }`}
                  />
                  {/* card */}
                  <div className="relative rounded-2xl bg-white/80 backdrop-blur-xl border border-white/60 px-4 py-3.5 shadow-[0_10px_40px_-15px_rgba(99,102,241,0.5)]">
                    <div className="flex items-center gap-2.5">
                      <div className="h-9 w-9 shrink-0 rounded-xl bg-[linear-gradient(135deg,#3b82f6,#6366f1,#a855f7)] flex items-center justify-center shadow-[0_6px_20px_-6px_rgba(99,102,241,0.7)]">
                        <Icon className="h-4 w-4 text-white" strokeWidth={2.25} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold text-slate-900 leading-tight truncate">
                          {p.name}
                        </div>
                        <div className="text-[10.5px] text-slate-500 leading-tight mt-0.5 line-clamp-2">
                          {p.description}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>

        {/* === Mobile stacked cards === */}
        <div className="md:hidden mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {products.map((p, i) => {
            const Icon = p.icon;
            return (
              <motion.div
                key={p.key}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05, duration: 0.4 }}
                className="relative rounded-2xl"
              >
                <div className="absolute -inset-[1.5px] rounded-2xl bg-[conic-gradient(from_0deg,#3b82f6,#a855f7,#6366f1,#3b82f6)] opacity-50 blur-[1px]" />
                <div className="relative rounded-2xl bg-white/85 backdrop-blur-xl border border-white/60 p-4 shadow-[0_10px_40px_-15px_rgba(99,102,241,0.4)]">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 shrink-0 rounded-xl bg-[linear-gradient(135deg,#3b82f6,#6366f1,#a855f7)] flex items-center justify-center">
                      <Icon className="h-5 w-5 text-white" strokeWidth={2.25} />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        {p.name}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {p.description}
                      </div>
                    </div>
                  </div>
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

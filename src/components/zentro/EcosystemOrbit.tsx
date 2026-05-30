import { motion } from "framer-motion";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import { ZENTRO_PRODUCTS } from "@/data/zentroProducts";

export const EcosystemOrbit = () => {
  const [active, setActive] = useState<number | null>(null);

  return (
    <section className="py-24 md:py-32 relative overflow-hidden bg-gradient-mesh">
      {/* Ambient backdrop */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[700px] w-[700px] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute top-1/3 right-1/4 h-[300px] w-[300px] rounded-full bg-brand-purple/15 blur-[100px]" />
      </div>

      {/* Grid texture */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="container relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-2xl mx-auto mb-20"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-5">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs uppercase tracking-widest text-primary font-bold">
              The Ecosystem
            </span>
          </div>
          <h2 className="text-4xl md:text-6xl font-extrabold mb-5 tracking-tight">
            One Universe.{" "}
            <span className="gradient-brand-text">Nine Products.</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            Hover or tap any product to explore how it powers the Zentroverse stack.
          </p>
        </motion.div>

        <div
          className="relative mx-auto"
          style={{ width: "min(100%, 720px)", aspectRatio: "1/1" }}
        >
          {/* Rotating outer orbit */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
            className="absolute inset-[4%] rounded-full border border-primary/20"
            style={{
              background:
                "conic-gradient(from 0deg, transparent, hsl(var(--primary)/0.25), transparent 30%)",
              WebkitMask:
                "radial-gradient(closest-side, transparent calc(100% - 2px), #000 calc(100% - 1px))",
              mask: "radial-gradient(closest-side, transparent calc(100% - 2px), #000 calc(100% - 1px))",
            }}
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
            className="absolute inset-[4%] rounded-full border border-dashed border-primary/15"
          />
          <div className="absolute inset-[22%] rounded-full border border-brand-purple/15" />
          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.1, 0.4] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute inset-[30%] rounded-full bg-gradient-brand blur-2xl"
          />

          {/* Connecting SVG lines */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <defs>
              <radialGradient id="lineFade" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.5" />
                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
              </radialGradient>
            </defs>
            {ZENTRO_PRODUCTS.map((_, i) => {
              const angle =
                (i / ZENTRO_PRODUCTS.length) * 2 * Math.PI - Math.PI / 2;
              const r = 44;
              const x = 50 + r * Math.cos(angle);
              const y = 50 + r * Math.sin(angle);
              const isActive = active === i;
              return (
                <motion.line
                  key={i}
                  x1="50"
                  y1="50"
                  x2={x}
                  y2={y}
                  stroke={isActive ? "hsl(var(--primary))" : "url(#lineFade)"}
                  strokeWidth={isActive ? "0.3" : "0.15"}
                  strokeDasharray="0.6 0.6"
                  initial={{ pathLength: 0, opacity: 0 }}
                  whileInView={{ pathLength: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + i * 0.05, duration: 0.8 }}
                />
              );
            })}
          </svg>

          {/* Center node */}
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="relative"
            >
              <div className="absolute inset-0 rounded-full bg-gradient-brand blur-2xl opacity-60" />
              <div className="relative h-36 w-36 md:h-44 md:w-44 rounded-full bg-gradient-brand text-white flex flex-col items-center justify-center font-extrabold shadow-elegant border border-white/20">
                <Sparkles className="h-5 w-5 mb-1 opacity-90" />
                <span className="text-lg md:text-xl tracking-tight">Zentroverse</span>
                <span className="text-[10px] font-medium opacity-80 mt-0.5 tracking-widest uppercase">
                  Core
                </span>
              </div>
            </motion.div>
          </div>

          {/* Orbiting products */}
          {ZENTRO_PRODUCTS.map((p, i) => {
            const angle =
              (i / ZENTRO_PRODUCTS.length) * 2 * Math.PI - Math.PI / 2;
            const r = 44;
            const x = 50 + r * Math.cos(angle);
            const y = 50 + r * Math.sin(angle);
            const Icon = p.icon;
            const isActive = active === i;
            return (
              <motion.button
                key={p.key}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onClick={() => setActive(isActive ? null : i)}
                initial={{ opacity: 0, scale: 0 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{
                  delay: i * 0.07,
                  type: "spring",
                  stiffness: 200,
                  damping: 15,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center gap-2 ${
                  isActive ? "z-20" : "z-10"
                }`}
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                <motion.div
                  animate={
                    isActive
                      ? { y: [0, -4, 0] }
                      : { y: [0, -2, 0] }
                  }
                  transition={{
                    duration: isActive ? 1.5 : 3 + i * 0.2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="relative"
                >
                  {/* Glow ring */}
                  <div
                    className={`absolute -inset-2 rounded-2xl ${p.bg} blur-xl transition-opacity duration-300 ${
                      isActive ? "opacity-80" : "opacity-0 group-hover:opacity-60"
                    }`}
                  />
                  <div
                    className={`relative h-16 w-16 md:h-[72px] md:w-[72px] rounded-2xl bg-card ring-2 ${p.ring} flex items-center justify-center shadow-card transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6 ${
                      isActive ? "scale-110 -rotate-6 shadow-elegant" : ""
                    }`}
                  >
                    <Icon className={`h-7 w-7 md:h-8 md:w-8 ${p.color}`} />
                    {/* Pulse dot */}
                    <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                      <span
                        className={`absolute inline-flex h-full w-full rounded-full ${p.bg} opacity-75 animate-ping`}
                      />
                      <span
                        className={`relative inline-flex rounded-full h-2.5 w-2.5 ${p.bg} ring-2 ring-background`}
                      />
                    </span>
                  </div>
                </motion.div>
                <div
                  className={`text-[11px] md:text-xs font-bold whitespace-nowrap px-2 py-0.5 rounded-md transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "bg-background/60 backdrop-blur"
                  }`}
                >
                  {p.name}
                </div>
                {isActive && (
                  <motion.div
                    initial={{ opacity: 0, y: -4, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className="absolute top-full mt-2 w-48 rounded-xl bg-card border border-border shadow-elegant p-3 text-xs text-left"
                  >
                    <div className="font-bold mb-0.5">{p.name}</div>
                    <div className="text-muted-foreground leading-relaxed">
                      {p.description}
                    </div>
                  </motion.div>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

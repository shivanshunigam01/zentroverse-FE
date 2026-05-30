import { motion } from "framer-motion";
import { useState } from "react";
import { ZENTRO_PRODUCTS } from "@/data/zentroProducts";

export const EcosystemOrbit = () => {
  const [active, setActive] = useState<number | null>(null);

  return (
    <section className="py-24 md:py-32 relative overflow-hidden bg-gradient-mesh">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="text-xs uppercase tracking-widest text-primary font-bold mb-3">The Ecosystem</div>
          <h2 className="text-3xl md:text-5xl font-extrabold mb-4">
            One Universe. <span className="gradient-brand-text">Nine Products.</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            Hover or tap any product to see how it powers the Zentroverse stack.
          </p>
        </div>

        <div className="relative mx-auto" style={{ width: "min(100%, 640px)", aspectRatio: "1/1" }}>
          {/* Orbit rings */}
          <div className="absolute inset-[8%] rounded-full border-2 border-dashed border-primary/20" />
          <div className="absolute inset-[22%] rounded-full border border-brand-purple/15" />

          {/* Center */}
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="h-32 w-32 md:h-40 md:w-40 rounded-full bg-gradient-brand text-white flex items-center justify-center font-extrabold text-lg md:text-xl shadow-elegant"
            >
              Zentroverse
            </motion.div>
          </div>

          {/* Orbiting products */}
          {ZENTRO_PRODUCTS.map((p, i) => {
            const angle = (i / ZENTRO_PRODUCTS.length) * 2 * Math.PI - Math.PI / 2;
            const r = 44; // percent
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
                transition={{ delay: i * 0.06 }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center gap-1.5 ${isActive ? "z-20" : "z-10"}`}
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                <div className={`h-14 w-14 md:h-16 md:w-16 rounded-2xl ${p.bg} ring-2 ${p.ring} flex items-center justify-center backdrop-blur transition-transform group-hover:scale-110 bg-card shadow-card`}>
                  <Icon className={`h-6 w-6 md:h-7 md:w-7 ${p.color}`} />
                </div>
                <div className="text-[10px] md:text-xs font-bold whitespace-nowrap">{p.name}</div>
                {isActive && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute top-full mt-2 w-44 rounded-xl bg-card border border-border shadow-card p-3 text-xs"
                  >
                    <div className="font-bold mb-0.5">{p.name}</div>
                    <div className="text-muted-foreground">{p.description}</div>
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

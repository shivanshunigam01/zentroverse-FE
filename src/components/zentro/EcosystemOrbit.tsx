import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { ZENTRO_PRODUCTS, type ZentroProduct } from "@/data/zentroProducts";

// Arrange 8 products around the core, keep ZentroOS folded inside the grid (9th).
const ORDER = [
  "zentrosight", "zentroflow", "zentrobot",
  "zentrodeal",  "core",        "zentrodial",
  "zentroads",   "zentrosure",  "zentrotrack",
];

const byKey = Object.fromEntries(ZENTRO_PRODUCTS.map((p) => [p.key, p]));

function ProductCard({ p, i }: { p: ZentroProduct; i: number }) {
  const Icon = p.icon;
  // split name: "Zentro" + suffix
  const suffix = p.name.replace(/^Zentro/i, "");
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: i * 0.05, duration: 0.4, ease: "easeOut" }}
    >
      <Link
        to={`/products/${p.key}`}
        className="group block rounded-2xl bg-white p-4 text-center border border-slate-200/70 shadow-[0_10px_30px_-18px_rgba(30,64,175,0.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_45px_-20px_rgba(30,64,175,0.45)] hover:border-blue-200"
      >
        <div className="relative mx-auto -mt-9 mb-2 h-14 w-14">
          <div className={`absolute inset-0 rounded-full ${p.bg} blur-xl opacity-70 group-hover:opacity-100 transition-opacity`} />
          <div className={`relative h-14 w-14 rounded-full bg-white p-1 shadow-md ring-1 ring-slate-100`}>
            <div className={`flex h-full w-full items-center justify-center rounded-full ${p.bg}`}>
              <Icon className={`h-6 w-6 ${p.color}`} strokeWidth={2.25} />
            </div>
          </div>
        </div>
        <h3 className="text-[15px] font-bold text-slate-900">
          Zentro<span className={p.color}>{suffix.toUpperCase()}</span>
        </h3>
        <p className="mt-1 text-xs text-slate-500 leading-snug">{p.description}</p>
      </Link>
    </motion.div>
  );
}

function CoreNode() {
  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      whileInView={{ scale: 1, opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="relative flex items-center justify-center"
    >
      {/* Outer pulse rings */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-400/30 via-violet-400/30 to-fuchsia-400/30 blur-3xl scale-150 animate-pulse" />
      <div className="absolute inset-0 rounded-full border border-blue-200/60 scale-[1.45]" />
      <div className="absolute inset-0 rounded-full border border-violet-200/50 scale-[1.7]" />

      <div className="relative aspect-square w-full max-w-[230px] rounded-full bg-[radial-gradient(circle_at_30%_30%,#60a5fa_0%,#6366f1_45%,#a855f7_100%)] shadow-[0_25px_70px_-15px_rgba(99,102,241,0.7)] flex flex-col items-center justify-center text-white">
        <Sparkles className="h-7 w-7 mb-2 opacity-90" />
        <div className="text-xl md:text-2xl font-extrabold tracking-tight">Zentroverse</div>
        <div className="mt-1 text-[10px] tracking-[0.4em] font-semibold text-white/80">CORE</div>
      </div>
    </motion.div>
  );
}

export default function EcosystemOrbit() {
  return (
    <section className="relative w-full bg-white py-16 md:py-24 px-4 overflow-hidden">
      {/* ambient backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,0.08),transparent_60%)]" />
      <div
        aria-hidden
        className="pointer-events-none absolute top-20 left-10 h-24 w-24 opacity-40"
        style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, rgba(99,102,241,0.4) 1px, transparent 0)",
          backgroundSize: "10px 10px",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-20 right-10 h-24 w-24 opacity-40"
        style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, rgba(168,85,247,0.4) 1px, transparent 0)",
          backgroundSize: "10px 10px",
        }}
      />

      <div className="relative max-w-6xl mx-auto">
        {/* Eyebrow */}
        <div className="flex items-center justify-center gap-3 mb-5">
          <span className="h-px w-10 bg-blue-200" />
          <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-100">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            <p className="text-[11px] tracking-[0.35em] font-bold text-blue-700 uppercase">
              The Zentroverse Ecosystem
            </p>
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
          </div>
          <span className="h-px w-10 bg-blue-200" />
        </div>

        <h2 className="text-center text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900">
          One Universe.{" "}
          <span className="bg-gradient-to-r from-blue-600 via-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
            Nine Products.
          </span>
        </h2>
        <p className="mt-4 text-center text-sm md:text-base text-slate-500 max-w-2xl mx-auto">
          Tap any product to explore how it powers the Zentroverse ecosystem.
        </p>

        {/* Grid with core in the middle */}
        <div className="relative mt-16 grid grid-cols-2 md:grid-cols-3 gap-y-12 gap-x-6 md:gap-x-10 max-w-5xl mx-auto">
          {ORDER.map((key, i) => {
            if (key === "core") {
              return (
                <div key="core" className="hidden md:flex items-center justify-center">
                  <CoreNode />
                </div>
              );
            }
            const p = byKey[key];
            if (!p) return null;
            return <ProductCard key={p.key} p={p} i={i} />;
          })}
        </div>

        {/* Mobile core */}
        <div className="md:hidden mt-10 flex justify-center">
          <CoreNode />
        </div>
      </div>
    </section>
  );
}

import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Check, Handshake, Sparkles } from "lucide-react";
import { SOLUTION_BRANDS, TIER_LABELS, type SolutionTier } from "@/data/homeContent";
import { SectionHeader } from "./SectionHeader";

const TIER_ORDER: SolutionTier[] = [1, 2, 3];

const tierStyles: Record<SolutionTier, string> = {
  1: "lg:col-span-1 ring-2 ring-primary/30 shadow-elegant",
  2: "ring-1 ring-border",
  3: "opacity-95",
};

export const SolutionEcosystem = () => (
  <section id="solutions" className="py-16 md:py-24 lg:py-32 bg-gradient-mesh">
    <div className="container">
      <SectionHeader
        eyebrow="Our Ecosystem"
        title="Our Solutions Ecosystem"
        subtitle="Nine integrated brands — prioritized by business impact. Revenue drivers first, enterprise solutions next, specialized platforms when you need them."
      />

      {TIER_ORDER.map((tier) => {
        const brands = SOLUTION_BRANDS.filter((b) => b.tier === tier);
        return (
          <div key={tier} className="mb-12 last:mb-0">
            <div className="flex items-center gap-3 mb-6">
              <div className={`text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full ${
                tier === 1 ? "bg-primary text-primary-foreground" : tier === 2 ? "bg-secondary text-secondary-foreground" : "bg-muted text-muted-foreground"
              }`}>
                Level {tier} — {TIER_LABELS[tier]}
              </div>
              {tier === 1 && (
                <span className="text-xs text-muted-foreground hidden sm:inline">
                  + Business Consultancy & Network Expansion
                </span>
              )}
            </div>

            <div className={`grid gap-5 md:gap-6 ${
              tier === 1 ? "md:grid-cols-2 lg:grid-cols-3" : tier === 2 ? "md:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-2"
            }`}>
              {brands.map((brand, i) => {
                const Icon = brand.icon;
                return (
                  <motion.div
                    key={brand.key}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.06 }}
                    className={`group rounded-2xl border border-border bg-card p-6 hover:-translate-y-1 transition-all ${tierStyles[tier]} ${tier === 1 ? "p-7 md:p-8" : ""}`}
                  >
                    <div className={`h-12 w-12 rounded-xl ${brand.bg} ring-1 ${brand.ring} flex items-center justify-center mb-4 ${tier === 1 ? "h-14 w-14" : ""}`}>
                      <Icon className={`${brand.color} ${tier === 1 ? "h-7 w-7" : "h-6 w-6"}`} />
                    </div>
                    <h3 className={`font-extrabold mb-1 ${tier === 1 ? "text-2xl" : "text-xl"}`}>{brand.name}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{brand.tagline}</p>
                    <ul className="space-y-1.5 mb-5">
                      {brand.features.map((f) => (
                        <li key={f} className="flex items-center gap-2 text-sm">
                          <Check className={`h-3.5 w-3.5 ${brand.color}`} />
                          {f}
                        </li>
                      ))}
                    </ul>
                    <Link to={`/products/${brand.key}`} className={`inline-flex items-center gap-1.5 text-sm font-bold ${brand.color} group-hover:gap-2.5 transition-all`}>
                      Explore <ArrowRight className="h-4 w-4" />
                    </Link>
                  </motion.div>
                );
              })}

              {tier === 1 && (
                <>
                  <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="group rounded-2xl border border-border bg-card p-7 md:p-8 ring-2 ring-primary/30 shadow-elegant hover:-translate-y-1 transition-all"
                  >
                    <div className="h-14 w-14 rounded-xl bg-brand-purple/10 ring-1 ring-brand-purple/30 flex items-center justify-center mb-4">
                      <Handshake className="h-7 w-7 text-brand-purple" />
                    </div>
                    <h3 className="text-2xl font-extrabold mb-1">Business Consultancy</h3>
                    <p className="text-sm text-muted-foreground mb-4">Strategic Growth Advisory</p>
                    <ul className="space-y-1.5 mb-5 text-sm">
                      {["Growth Strategy", "Sales Transformation", "Process Optimization", "Digital Roadmap"].map((f) => (
                        <li key={f} className="flex items-center gap-2">
                          <Check className="h-3.5 w-3.5 text-brand-purple" />
                          {f}
                        </li>
                      ))}
                    </ul>
                    <Link to="/services/business-consultancy" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-purple group-hover:gap-2.5 transition-all">
                      Learn more <ArrowRight className="h-4 w-4" />
                    </Link>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.06 }}
                    className="group rounded-2xl border border-border bg-card p-7 md:p-8 ring-2 ring-primary/30 shadow-elegant hover:-translate-y-1 transition-all"
                  >
                    <div className="h-14 w-14 rounded-xl bg-primary/10 ring-1 ring-primary/30 flex items-center justify-center mb-4">
                      <Sparkles className="h-7 w-7 text-primary" />
                    </div>
                    <h3 className="text-2xl font-extrabold mb-1">Network Expansion</h3>
                    <p className="text-sm text-muted-foreground mb-4">Dealer & Franchise Growth</p>
                    <ul className="space-y-1.5 mb-5 text-sm">
                      {["Market Mapping", "Dealer Recruitment", "Territory Planning", "Channel Audits"].map((f) => (
                        <li key={f} className="flex items-center gap-2">
                          <Check className="h-3.5 w-3.5 text-primary" />
                          {f}
                        </li>
                      ))}
                    </ul>
                    <Link to="/services/network-expansion" className="inline-flex items-center gap-1.5 text-sm font-bold text-primary group-hover:gap-2.5 transition-all">
                      Learn more <ArrowRight className="h-4 w-4" />
                    </Link>
                  </motion.div>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  </section>
);

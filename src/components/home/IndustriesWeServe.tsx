import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Building2, Sparkles } from "lucide-react";
import { HOME_INDUSTRY_CARDS, INDUSTRIES_SECTION_SUBTITLE } from "@/data/industriesContent";
import { SectionHeader } from "./SectionHeader";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const FEATURED_ACCENTS: Record<string, string> = {
  automotive: "from-rose-500/15 via-transparent to-primary/10",
  "ev-e-rickshaw": "from-amber-500/15 via-transparent to-emerald-500/10",
  msme: "from-primary/15 via-transparent to-brand-purple/10",
};

const CARD_WASH: Record<string, string> = {
  automotive: "group-hover:border-rose-500/35",
  "ev-e-rickshaw": "group-hover:border-amber-500/35",
  msme: "group-hover:border-primary/40",
  manufacturing: "group-hover:border-slate-500/35",
  retail: "group-hover:border-pink-500/35",
  education: "group-hover:border-blue-500/35",
  healthcare: "group-hover:border-emerald-500/35",
  franchise: "group-hover:border-violet-500/35",
  distribution: "group-hover:border-orange-500/35",
};

export const IndustriesWeServe = () => {
  const featured = HOME_INDUSTRY_CARDS.filter((c) => c.featured);
  const rest = HOME_INDUSTRY_CARDS.filter((c) => !c.featured);

  return (
    <section id="industries" className="relative py-16 md:py-24 lg:py-28 overflow-hidden bg-gradient-mesh">
      <div
        className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute bottom-0 left-0 h-64 w-64 rounded-full bg-brand-purple/10 blur-3xl"
        aria-hidden
      />

      <div className="container relative">
        <SectionHeader
          eyebrow="Sectors"
          title="Industries We Serve"
          subtitle={INDUSTRIES_SECTION_SUBTITLE}
        />

        <div className="grid gap-4 md:gap-5 lg:grid-cols-12 lg:gap-6 mb-10 md:mb-12">
          {featured.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: i * 0.08, duration: 0.45 }}
              className="lg:col-span-4"
            >
              <IndustryCard item={item} featured />
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {rest.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ delay: 0.05 + i * 0.05, duration: 0.4 }}
            >
              <IndustryCard item={item} />
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-12 md:mt-14 flex flex-col sm:flex-row items-center justify-center gap-4 rounded-2xl border border-border/80 bg-card/60 backdrop-blur-sm px-6 py-6 md:px-10 md:py-8 shadow-card"
        >
          <div className="flex items-center gap-3 text-center sm:text-left">
            <span className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Building2 className="h-6 w-6" />
            </span>
            <div>
              <p className="text-sm font-bold">Not sure which stack fits your sector?</p>
              <p className="text-sm text-muted-foreground mt-0.5">
                Browse detailed playbooks, problems we solve, and recommended Zentroverse products.
              </p>
            </div>
          </div>
          <Button variant="hero" size="lg" className="shrink-0 w-full sm:w-auto" asChild>
            <Link to="/industries">
              Explore all industries
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
};

type CardProps = {
  item: (typeof HOME_INDUSTRY_CARDS)[number];
  featured?: boolean;
};

function IndustryCard({ item, featured }: CardProps) {
  const wash = FEATURED_ACCENTS[item.id];
  const borderHover = CARD_WASH[item.id] ?? "group-hover:border-primary/35";

  return (
    <Link
      to={item.href}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-all duration-300",
        "hover:shadow-elegant hover:-translate-y-1",
        borderHover,
        featured ? "p-6 md:p-7 min-h-[220px]" : "p-5 md:p-6 min-h-[168px]",
      )}
    >
      {featured && wash && (
        <div
          className={cn("pointer-events-none absolute inset-0 bg-gradient-to-br opacity-80", wash)}
          aria-hidden
        />
      )}

      <div className="relative flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-3 mb-3">
          <span
            className={cn(
              "flex items-center justify-center rounded-2xl bg-background/80 ring-1 ring-border shadow-sm transition-transform duration-300 group-hover:scale-105",
              featured ? "h-14 w-14 text-3xl" : "h-12 w-12 text-2xl",
            )}
            aria-hidden
          >
            {item.icon}
          </span>
          {featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary">
              <Sparkles className="h-3 w-3" />
              Core vertical
            </span>
          )}
        </div>

        <h3
          className={cn(
            "font-extrabold leading-tight group-hover:text-primary transition-colors",
            featured ? "text-xl md:text-2xl" : "text-lg",
          )}
        >
          {item.name}
        </h3>

        <p
          className={cn(
            "mt-2 text-muted-foreground leading-relaxed flex-1",
            featured ? "text-sm line-clamp-3" : "text-xs sm:text-sm line-clamp-2",
          )}
        >
          {item.tagline}.
        </p>

        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Recommended solutions">
          {item.solutions.map((s) => (
            <li
              key={s}
              className="rounded-md bg-muted/80 px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors"
            >
              {s}
            </li>
          ))}
        </ul>

        <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-muted-foreground group-hover:text-primary group-hover:gap-2 transition-all">
          View sector details
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}
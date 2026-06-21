import { motion } from "framer-motion";
import { ArrowRight, Calendar, ClipboardCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HERO } from "@/data/homeContent";
import { trackEvent } from "@/lib/analytics";

export const HeroBanner = () => (
  <section className="relative pt-20 md:pt-28 pb-16 md:pb-20 overflow-hidden hero-bg" aria-label="Hero">
    <div className="absolute -top-20 -left-20 w-[28rem] h-[28rem] bg-brand-purple/20 rounded-full blur-3xl animate-float" />
    <div className="absolute top-20 -right-20 w-[28rem] h-[28rem] bg-primary/20 rounded-full blur-3xl animate-float-delayed" />
    <div className="absolute inset-0 grid-pattern opacity-40" />

    <div className="container relative text-center max-w-5xl">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 backdrop-blur px-4 py-1.5 text-xs font-semibold mb-6 shadow-soft"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
        {HERO.badge}
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-[1.75rem] sm:text-4xl md:text-5xl lg:text-6xl font-extrabold leading-[1.08] mb-4"
      >
        {HERO.headline.split("&").map((part, i) =>
          i === 0 ? (
            <span key={i}>{part.trim()} & </span>
          ) : (
            <span key={i} className="gradient-brand-text">{part.trim()}</span>
          ),
        )}
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="text-sm sm:text-base font-semibold text-primary mb-4 max-w-3xl mx-auto"
      >
        {HERO.tagline}
      </motion.p>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-base sm:text-lg md:text-xl text-muted-foreground mb-10 max-w-4xl mx-auto leading-relaxed"
      >
        {HERO.subheadline}
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="flex flex-col sm:flex-row gap-3 justify-center"
      >
        {HERO.ctas.map((cta) => (
          <Button key={cta.label} variant={cta.variant} size="xl" asChild>
            <a
              href={cta.href}
              onClick={() => cta.event && trackEvent(cta.event, { source: "hero", cta: cta.label })}
            >
              {cta.label === "Book Free Consultation" && <Calendar className="h-4 w-4" />}
              {cta.label === "Request Demo" && <ArrowRight className="h-4 w-4" />}
              {cta.label === "Get Free Business Audit" && <ClipboardCheck className="h-4 w-4" />}
              {cta.label}
            </a>
          </Button>
        ))}
      </motion.div>
    </div>
  </section>
);

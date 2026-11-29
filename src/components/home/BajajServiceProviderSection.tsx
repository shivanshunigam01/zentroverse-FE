import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Calendar, CheckCircle2, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BAJAJ_PARTNERSHIP, BAJAJ_PARTNERSHIP_BANNER_SRC } from "@/data/bajajPartnershipContent";
import { cn } from "@/lib/utils";

export const BajajServiceProviderSection = () => {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="bajaj-service-partner"
      aria-labelledby="bajaj-sp-heading"
      className="relative py-16 md:py-20 lg:py-24 overflow-hidden border-b border-border/50"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/[0.04] via-background to-brand-purple/[0.05]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-24 top-1/4 h-80 w-80 rounded-full bg-primary/8 blur-3xl"
        aria-hidden
      />

      <div className="container relative">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-16 items-center max-w-6xl mx-auto">
          <motion.div
            className="lg:col-span-6 order-2 lg:order-1"
            initial={reduceMotion ? false : { opacity: 0, x: -18 }}
            whileInView={reduceMotion ? undefined : { opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
          >
            <p className="text-xs font-bold uppercase tracking-widest text-primary mb-3">
              {BAJAJ_PARTNERSHIP.eyebrow}
            </p>
            <h2
              id="bajaj-sp-heading"
              className="text-2xl sm:text-3xl md:text-4xl font-extrabold leading-tight tracking-tight mb-2"
            >
              {BAJAJ_PARTNERSHIP.title}
            </h2>
            <p className="text-lg md:text-xl font-semibold text-foreground/90 mb-4">
              {BAJAJ_PARTNERSHIP.subtitle}
            </p>
            <p className="text-muted-foreground leading-relaxed mb-6 max-w-xl">
              {BAJAJ_PARTNERSHIP.paragraph}
            </p>

            <ul className="space-y-3 mb-8" role="list">
              {BAJAJ_PARTNERSHIP.highlights.map((item) => (
                <li key={item.title} className="flex gap-3 text-sm">
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" aria-hidden />
                  <div>
                    <span className="font-bold text-foreground">{item.title}</span>
                    <p className="text-muted-foreground mt-0.5 leading-relaxed">{item.body}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-4 mb-8 text-sm">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-muted-foreground">
                <Calendar className="h-4 w-4 text-primary" aria-hidden />
                <span>
                  <span className="font-semibold text-foreground">{BAJAJ_PARTNERSHIP.effectiveLabel}:</span>{" "}
                  {BAJAJ_PARTNERSHIP.effectiveDate}
                </span>
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary">
                <Shield className="h-3.5 w-3.5" aria-hidden />
                {BAJAJ_PARTNERSHIP.relationship}
              </span>
            </div>

            <Button variant="hero" size="lg" asChild className="shadow-soft">
              <Link to={BAJAJ_PARTNERSHIP.ctaHref}>
                {BAJAJ_PARTNERSHIP.ctaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>

            <p className="mt-6 text-[11px] sm:text-xs text-muted-foreground leading-relaxed max-w-xl">
              {BAJAJ_PARTNERSHIP.disclaimer}
            </p>
          </motion.div>

          <motion.div
            className="lg:col-span-6 order-1 lg:order-2"
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.05 }}
          >
            <div
              className={cn(
                "relative rounded-2xl border border-border/80 bg-white overflow-hidden shadow-elegant",
              )}
            >
              <div className="relative aspect-[4/3] sm:aspect-[16/10] overflow-hidden bg-white">
                <img
                  src={BAJAJ_PARTNERSHIP_BANNER_SRC}
                  alt="Bajaj Auto and Zentroverse Global — official service provider for dealer and sub-dealer network expansion"
                  className="h-full w-full object-contain p-2 sm:p-3"
                  loading="eager"
                  decoding="async"
                  width={1200}
                  height={750}
                />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Calendar, ClipboardCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HERO } from "@/data/homeContent";
import { trackEvent } from "@/lib/analytics";
import { useHeroSeoSection } from "@/hooks/useCmsSections";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";

function renderHeadline(headline: string) {
  if (!headline.includes("&")) {
    return <span>{headline}</span>;
  }
  const parts = headline.split("&");
  return parts.map((part, i) =>
    i === 0 ? (
      <span key={i}>
        {part.trim()}
        {i < parts.length - 1 ? " & " : ""}
      </span>
    ) : (
      <span key={i} className="gradient-brand-text">
        {part.trim()}
      </span>
    ),
  );
}

/** Business intro below cinematic video (all viewports on home). */
export function HeroIntroSection() {
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const { hero } = useHeroSeoSection();
  const headline = hero.headline || HERO.headline;
  const tagline = hero.tagline || HERO.tagline;
  const subheadline = hero.subheadline || HERO.subheadline;
  const ctas = HERO.ctas;
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  return (
    <section
      id="hero-intro"
      className={cn(
        "relative overflow-hidden hero-bg",
        isHome
          ? isDesktop
            ? "pt-14 pb-16 md:pb-20"
            : "pt-12 pb-16 md:pb-20"
          : isDesktop
            ? "pt-16 pb-16 md:pb-20"
            : "pt-24 pb-16 md:pt-28 md:pb-20",
      )}
      aria-label="Business introduction"
    >
      <div className="absolute -top-20 -left-20 w-[28rem] h-[28rem] bg-brand-purple/20 rounded-full blur-3xl animate-float pointer-events-none" />
      <div className="absolute top-20 -right-20 w-[28rem] h-[28rem] bg-primary/20 rounded-full blur-3xl animate-float-delayed pointer-events-none" />
      <div className="absolute inset-0 grid-pattern opacity-40 pointer-events-none" />

      <div className="container relative text-center max-w-5xl">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.05 }}
          className="text-[1.75rem] sm:text-4xl md:text-5xl lg:text-6xl font-extrabold leading-[1.08] mb-4"
        >
          {renderHeadline(headline)}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-sm sm:text-base font-semibold text-primary mb-4 max-w-3xl mx-auto"
        >
          {tagline}
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.15 }}
          className="text-base sm:text-lg md:text-xl text-muted-foreground mb-10 max-w-4xl mx-auto leading-relaxed"
        >
          {subheadline}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="flex flex-col sm:flex-row flex-wrap gap-3 justify-center"
        >
          {ctas.map((cta) => {
            const icon =
              cta.label === "Book Free Consultation" ? (
                <Calendar className="h-4 w-4" />
              ) : cta.label === "Request Demo" ? (
                <ArrowRight className="h-4 w-4" />
              ) : cta.label === "Get Free Business Audit" ? (
                <ClipboardCheck className="h-4 w-4" />
              ) : cta.label === "Free Trial" ? (
                <Sparkles className="h-4 w-4" />
              ) : null;
            const onClick = () =>
              cta.event && trackEvent(cta.event, { source: "hero-intro", cta: cta.label });
            const isRoute = cta.href.startsWith("/");

            return (
              <Button key={cta.label} variant={cta.variant} size="xl" asChild>
                {isRoute ? (
                  <Link to={cta.href} onClick={onClick}>
                    {icon}
                    {cta.label}
                  </Link>
                ) : (
                  <a href={cta.href} onClick={onClick}>
                    {icon}
                    {cta.label}
                  </a>
                )}
              </Button>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
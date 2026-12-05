import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Calendar, CheckCircle2, ChevronLeft, ChevronRight, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import {
  AUTOMOTIVE_OEM_PARTNERSHIPS,
  type OemPartnershipBlock,
} from "@/data/automotiveOemPartnerships";
import { cn } from "@/lib/utils";

const OEM_TAB_LABELS: Record<string, string> = {
  "bajaj-service-partner": "Bajaj Auto",
  "force-motors-partnership": "Force Motors",
  "tata-motors-partnership": "Tata Motors",
};

const AUTOPLAY_MS = 5500;
const RESUME_AFTER_INTERACT_MS = 9000;

/** Don't start a swipe when the pointer is on a real control. */
function shouldAllowDrag(_api: CarouselApi, evt: Event): boolean {
  const target = evt.target;
  if (!(target instanceof Element)) return true;
  return !target.closest("a, button, [role='tab'], input, textarea, select, label");
}

function OemPartnershipSlide({
  partnership,
  index,
  onCta,
}: {
  partnership: OemPartnershipBlock;
  index: number;
  onCta: (href: string) => void;
}) {
  const headingId = `${partnership.id}-heading`;

  return (
    <article
      id={partnership.id}
      aria-labelledby={headingId}
      className="scroll-mt-24 h-full"
    >
      <div className="grid lg:grid-cols-12 gap-4 sm:gap-5 lg:gap-8 items-center h-full min-h-0">
        <div className="lg:col-span-6 order-2 lg:order-1 min-w-0 flex flex-col justify-center relative z-10">
          <h2
            id={headingId}
            className="text-lg sm:text-xl md:text-2xl xl:text-[1.65rem] font-extrabold leading-snug tracking-tight mb-1 sm:mb-1.5"
          >
            {partnership.title}
          </h2>
          <p className="text-sm sm:text-base md:text-lg font-semibold text-foreground/90 mb-2 sm:mb-2.5">
            {partnership.subtitle}
          </p>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mb-3 sm:mb-3.5 max-w-xl line-clamp-3 sm:line-clamp-4">
            {partnership.paragraph}
          </p>

          <ul className="space-y-1.5 sm:space-y-2 mb-3 sm:mb-3.5" role="list">
            {partnership.highlights.map((item) => (
              <li key={item.title} className="flex gap-2 text-xs sm:text-sm">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" aria-hidden />
                <div className="min-w-0">
                  <span className="font-bold text-foreground">{item.title}</span>
                  <p className="text-muted-foreground leading-snug line-clamp-1 sm:line-clamp-2">
                    {item.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-2 mb-3 text-[11px] sm:text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-muted-foreground">
              <Calendar className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden />
              <span>
                <span className="font-semibold text-foreground">{partnership.effectiveLabel}:</span>{" "}
                {partnership.effectiveDate}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-2.5 py-1 text-[10px] sm:text-xs font-semibold text-primary">
              <Shield className="h-3 w-3 shrink-0" aria-hidden />
              {partnership.relationship}
            </span>
          </div>

          {partnership.ctaLabel && partnership.ctaHref ? (
            <Button
              type="button"
              variant="hero"
              size="default"
              className="shadow-soft w-full sm:w-auto h-9 sm:h-10 text-sm relative z-20 pointer-events-auto"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onCta(partnership.ctaHref!);
              }}
            >
              {partnership.ctaLabel}
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : null}

          <p className="mt-2.5 text-[10px] sm:text-[11px] text-muted-foreground leading-snug max-w-xl line-clamp-2">
            {partnership.disclaimer}
          </p>
        </div>

        <div className="lg:col-span-6 order-1 lg:order-2 min-w-0">
          <div className="relative rounded-xl border border-border/80 bg-white overflow-hidden shadow-elegant mx-auto max-w-xl lg:max-w-none">
            <div className="relative h-[min(28vh,200px)] sm:h-[min(32vh,240px)] lg:h-[min(42vh,320px)] xl:h-[min(44vh,360px)] overflow-hidden bg-white">
              <img
                src={partnership.bannerSrc}
                alt={partnership.bannerAlt}
                className="h-full w-full object-contain p-1.5 sm:p-2 pointer-events-none select-none"
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
                width={1200}
                height={750}
                draggable={false}
              />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export const BajajServiceProviderSection = () => {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const [api, setApi] = useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const onSelect = useCallback((embla: CarouselApi) => {
    if (!embla) return;
    setSelectedIndex(embla.selectedScrollSnap());
  }, []);

  useEffect(() => {
    if (!api) return;
    onSelect(api);
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api, onSelect]);

  useEffect(() => {
    if (!api) return;
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return;
    const idx = AUTOMOTIVE_OEM_PARTNERSHIPS.findIndex((p) => p.id === hash);
    if (idx >= 0) api.scrollTo(idx, true);
  }, [api]);

  const pauseAutoplayTemporarily = useCallback(() => {
    setIsPaused(true);
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      setIsPaused(false);
      resumeTimerRef.current = null;
    }, RESUME_AFTER_INTERACT_MS);
  }, []);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!api || reduceMotion || isPaused) return;
    const id = window.setInterval(() => {
      api.scrollNext();
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [api, reduceMotion, isPaused]);

  const scrollTo = (index: number) => {
    pauseAutoplayTemporarily();
    api?.scrollTo(index);
  };

  const handleCta = useCallback(
    (href: string) => {
      pauseAutoplayTemporarily();
      const [pathAndQuery, hash] = href.split("#");
      const [pathname, search = ""] = (pathAndQuery || "/").split("?");
      navigate({
        pathname,
        search: search ? `?${search}` : "",
        hash: hash ? `#${hash}` : "",
      });
    },
    [navigate, pauseAutoplayTemporarily],
  );

  return (
    <section
      id="automotive-oem-partnerships"
      aria-label="Automotive OEM partnerships"
      className="relative py-8 sm:py-10 md:py-12 overflow-hidden border-b border-border/50"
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
        <motion.div
          className="max-w-6xl mx-auto rounded-2xl border border-border/70 bg-card/40 backdrop-blur-[2px] shadow-card px-3 sm:px-5 md:px-7 lg:px-8 py-4 sm:py-5 md:py-6 lg:min-h-[min(78svh,640px)] lg:flex lg:flex-col"
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.4 }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => {
            if (!resumeTimerRef.current) setIsPaused(false);
          }}
        >
          <header className="pb-3 sm:pb-4 text-center lg:text-left border-b border-border/50 shrink-0 relative z-20">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-primary mb-1">
                  Automotive channel development
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground max-w-xl mx-auto lg:mx-0 line-clamp-2">
                  Formal engagements with Bajaj Auto, Force Motors, and Tata Motors Commercial Vehicles.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="OEM partners"
                className="flex flex-wrap justify-center lg:justify-end gap-1.5 sm:gap-2 shrink-0"
              >
                {AUTOMOTIVE_OEM_PARTNERSHIPS.map((p, i) => {
                  const active = i === selectedIndex;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-controls={p.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        scrollTo(i);
                      }}
                      className={cn(
                        "rounded-full px-3 py-1.5 text-[11px] sm:text-xs font-semibold transition-colors border pointer-events-auto",
                        active
                          ? "bg-primary text-primary-foreground border-primary shadow-soft"
                          : "bg-card/80 text-muted-foreground border-border hover:border-primary/40 hover:text-foreground",
                      )}
                    >
                      {OEM_TAB_LABELS[p.id] ?? p.title}
                    </button>
                  );
                })}
              </div>
            </div>
          </header>

          <Carousel
            setApi={setApi}
            opts={{
              align: "start",
              loop: true,
              duration: reduceMotion ? 10 : 28,
              watchDrag: shouldAllowDrag,
            }}
            className="w-full flex-1 min-h-0 flex flex-col"
          >
            <CarouselContent className="-ml-0 flex-1">
              {AUTOMOTIVE_OEM_PARTNERSHIPS.map((partnership, index) => (
                <CarouselItem key={partnership.id} className="pl-0 basis-full pt-3 sm:pt-4">
                  <OemPartnershipSlide
                    partnership={partnership}
                    index={index}
                    onCta={handleCta}
                  />
                </CarouselItem>
              ))}
            </CarouselContent>

            <div className="relative z-20 flex items-center justify-between gap-3 pt-3 sm:pt-4 mt-auto border-t border-border/50 shrink-0">
              <p className="text-[11px] sm:text-xs text-muted-foreground tabular-nums">
                <span className="font-semibold text-foreground">{selectedIndex + 1}</span>
                {" / "}
                {AUTOMOTIVE_OEM_PARTNERSHIPS.length}
                {!reduceMotion ? (
                  <span className="ml-2 text-muted-foreground/70 hidden sm:inline">
                    {isPaused ? "Paused" : "Auto"}
                  </span>
                ) : null}
              </p>

              <div className="flex items-center gap-1.5" role="tablist" aria-label="Slide indicators">
                {AUTOMOTIVE_OEM_PARTNERSHIPS.map((p, i) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-label={`Go to ${OEM_TAB_LABELS[p.id] ?? p.title}`}
                    aria-current={i === selectedIndex ? "true" : undefined}
                    onClick={(e) => {
                      e.stopPropagation();
                      scrollTo(i);
                    }}
                    className={cn(
                      "h-1.5 rounded-full transition-all pointer-events-auto",
                      i === selectedIndex ? "w-5 bg-primary" : "w-1.5 bg-border hover:bg-primary/40",
                    )}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-full pointer-events-auto"
                  onClick={(e) => {
                    e.stopPropagation();
                    pauseAutoplayTemporarily();
                    api?.scrollPrev();
                  }}
                  aria-label="Previous OEM"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-full pointer-events-auto"
                  onClick={(e) => {
                    e.stopPropagation();
                    pauseAutoplayTemporarily();
                    api?.scrollNext();
                  }}
                  aria-label="Next OEM"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Carousel>
        </motion.div>
      </div>
    </section>
  );
};

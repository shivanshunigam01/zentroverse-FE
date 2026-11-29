import { motion, useReducedMotion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import { SectionHeader } from "@/components/home/SectionHeader";
import {
  RECOGNITIONS_DISCLAIMER,
  RECOGNITIONS_INTRO,
  RECOGNITION_ITEMS,
  type RecognitionItem,
} from "@/data/recognitionsContent";
import { cn } from "@/lib/utils";

function RecognitionCard({
  item,
  index,
  reduceMotion,
}: {
  item: RecognitionItem;
  index: number;
  reduceMotion: boolean;
}) {
  const logoPlate = (
    <div
      className={cn(
        "relative flex items-center justify-center w-full overflow-hidden rounded-xl border border-border/50 bg-white",
        "h-28 sm:h-32 md:h-36 lg:h-[9.5rem] px-4 py-4 sm:px-5 sm:py-5",
        "transition-all duration-300",
        item.websiteUrl && "group-hover:border-primary/30 group-hover:shadow-inner",
      )}
    >
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        aria-hidden
      />
      <motion.img
        src={item.logoSrc}
        alt={item.logoAlt}
        width={220}
        height={120}
        loading="lazy"
        decoding="async"
        className={cn(
          "relative z-[1] w-auto max-w-full object-contain",
          "max-h-[4.5rem] sm:max-h-[5.5rem] md:max-h-[6.25rem] lg:max-h-[7rem]",
          "drop-shadow-sm",
        )}
        whileHover={reduceMotion ? undefined : { scale: 1.05 }}
        transition={{ type: "spring", stiffness: 380, damping: 22 }}
      />
    </div>
  );

  const copy = (
    <div className="mt-4 space-y-2 text-center lg:text-left px-0.5">
      <h3 className="text-sm sm:text-base font-extrabold tracking-tight text-foreground flex items-center justify-center lg:justify-start gap-1.5">
        {item.name}
        {item.websiteUrl ? (
          <ExternalLink
            className="h-3.5 w-3.5 text-primary opacity-60 group-hover:opacity-100 transition-opacity shrink-0"
            aria-hidden
          />
        ) : null}
      </h3>
      <p className="text-xs sm:text-[13px] text-muted-foreground leading-relaxed line-clamp-4">
        {item.relationship}
      </p>
    </div>
  );

  const cardClass = cn(
    "group flex flex-col h-full rounded-2xl border border-border/70 bg-card/90 p-4 sm:p-5 lg:p-5",
    "shadow-soft transition-all duration-300",
    "hover:border-primary/25 hover:shadow-card hover:-translate-y-1",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
  );

  const motionProps = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 18, scale: 0.98 },
        whileInView: { opacity: 1, y: 0, scale: 1 },
        viewport: { once: true, amount: 0.15 },
        transition: { duration: 0.45, delay: index * 0.07, ease: "easeOut" as const },
      };

  if (item.websiteUrl) {
    return (
      <motion.article {...motionProps}>
        <a
          href={item.websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cardClass}
          aria-label={`${item.name} — opens official program website in a new tab`}
        >
          {logoPlate}
          {copy}
        </a>
      </motion.article>
    );
  }

  return (
    <motion.article {...motionProps} className={cardClass}>
      {logoPlate}
      {copy}
    </motion.article>
  );
}

export const RecognitionsSection = () => {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="recognitions"
      aria-label="Recognitions and registrations"
      className="relative py-16 md:py-20 lg:py-24 overflow-hidden border-y border-border/60 bg-gradient-to-b from-muted/25 via-background to-muted/20"
    >
      <div className="pointer-events-none absolute inset-0 opacity-40 mesh-bg" aria-hidden />

      <div className="container relative">
        <SectionHeader
          eyebrow="Credibility"
          title="Recognitions & Registrations"
          subtitle={RECOGNITIONS_INTRO}
          id="recognitions-heading"
          className="mb-10 md:mb-12"
        />

        {!reduceMotion && (
          <motion.div
            aria-hidden
            initial={{ scaleX: 0, opacity: 0 }}
            whileInView={{ scaleX: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="hidden lg:block h-px max-w-4xl mx-auto mb-10 bg-gradient-to-r from-transparent via-primary/40 to-transparent origin-center"
          />
        )}

        <ul
          className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-5 md:gap-6 list-none p-0 m-0"
          role="list"
        >
          {RECOGNITION_ITEMS.map((item, index) => (
            <li key={item.id} className="min-w-0">
              <RecognitionCard item={item} index={index} reduceMotion={!!reduceMotion} />
            </li>
          ))}
        </ul>

        <p className="mt-10 max-w-3xl mx-auto text-center text-[11px] sm:text-xs text-muted-foreground leading-relaxed">
          {RECOGNITIONS_DISCLAIMER}
        </p>
      </div>
    </section>
  );
};
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type Props = {
  image: string;
  imageAlt?: string;
  children: ReactNode;
  className?: string;
  /** When true (default), copy sits on a frosted panel for guaranteed contrast */
  boxed?: boolean;
  contentClassName?: string;
};

export function PageHeroMedia({
  image,
  imageAlt = "",
  children,
  className = "",
  boxed = true,
  contentClassName,
}: Props) {
  return (
    <section
      className={cn(
        "relative pt-24 pb-12 md:pt-28 md:pb-16 overflow-hidden isolate",
        className,
      )}
    >
      <img
        src={image}
        alt={imageAlt}
        className="hero-media-photo absolute inset-0 h-full w-full object-cover"
        loading="eager"
        decoding="async"
      />
      {/* Layered scrim — keeps photo visible but text always readable */}
      <div className="absolute inset-0 bg-background/55" aria-hidden />
      <div
        className="absolute inset-0 bg-gradient-to-br from-background/98 via-background/92 to-background/78"
        aria-hidden
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-background/88"
        aria-hidden
      />

      <div className={cn("container relative max-w-5xl", boxed && "px-4 sm:px-6")}>
        {boxed ? (
          <div
            className={cn(
              "hero-media-panel rounded-2xl border border-border/60 bg-background/95 backdrop-blur-md",
              "shadow-soft px-6 py-8 md:px-10 md:py-11",
              contentClassName,
            )}
          >
            {children}
          </div>
        ) : (
          <div className={cn("hero-readable-text", contentClassName)}>{children}</div>
        )}
      </div>
    </section>
  );
}

export function MotionHeroIntro({ children }: { children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
      {children}
    </motion.div>
  );
}
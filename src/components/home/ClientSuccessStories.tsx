import { motion } from "framer-motion";
import { PlayCircle, Quote, Star } from "lucide-react";
import { TESTIMONIALS } from "@/data/homeContent";
import { SectionHeader } from "./SectionHeader";

export const ClientSuccessStories = () => (
  <section className="py-16 md:py-24 lg:py-28 bg-gradient-mesh">
    <div className="container">
      <SectionHeader eyebrow="Testimonials" title="Customer Success Stories" />

      <div className="grid md:grid-cols-3 gap-6">
        {TESTIMONIALS.map((t, i) => (
          <motion.div
            key={t.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="rounded-2xl bg-card border border-border p-6 shadow-card group overflow-hidden"
          >
            {"videoUrl" in t && t.videoUrl ? (
              <a
                href={t.videoUrl}
                target="_blank"
                rel="noreferrer"
                className="aspect-video rounded-xl bg-gradient-to-br from-primary/15 to-brand-purple/15 mb-4 flex items-center justify-center group-hover:scale-[1.02] transition-transform relative"
              >
                <PlayCircle className="h-12 w-12 text-primary" />
                <span className="absolute bottom-2 right-2 text-[10px] font-bold uppercase tracking-wider bg-background/80 px-2 py-0.5 rounded text-muted-foreground">
                  Watch video
                </span>
              </a>
            ) : (
              <div className="aspect-video rounded-xl bg-gradient-to-br from-primary/15 to-brand-purple/15 mb-4 flex items-center justify-center">
                <PlayCircle className="h-12 w-12 text-primary" />
              </div>
            )}
            <Quote className="h-5 w-5 text-primary/40 mb-2" />
            <p className="text-sm leading-relaxed mb-4">{t.quote}</p>
            <div className="flex gap-0.5 mb-3">
              {Array.from({ length: t.rating }).map((_, j) => (
                <Star key={j} className="h-4 w-4 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <div className="text-sm font-extrabold">{t.name}</div>
            {"designation" in t && t.designation && (
              <div className="text-xs text-muted-foreground">{t.designation}</div>
            )}
            <div className="text-xs text-muted-foreground">{t.company}</div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

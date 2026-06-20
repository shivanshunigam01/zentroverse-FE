import { useState } from "react";
import { motion } from "framer-motion";
import { GALLERY_CATEGORIES } from "@/data/homeContent";
import { SectionHeader } from "./SectionHeader";
import { cn } from "@/lib/utils";

const galleryGradients = [
  "from-brand-purple/20 to-brand-blue/20",
  "from-primary/20 to-emerald-500/20",
  "from-rose-500/20 to-brand-pink/20",
  "from-amber-500/20 to-orange-500/20",
];

export const Gallery = () => {
  const [active, setActive] = useState(GALLERY_CATEGORIES[0]);

  return (
    <section id="gallery" className="py-16 md:py-24 lg:py-28 bg-background">
      <div className="container">
        <SectionHeader eyebrow="Gallery" title="Moments That Define Our Journey" />

        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActive(cat)}
              className={cn(
                "px-4 py-2 rounded-full text-xs font-bold transition-all border",
                active === cat
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card border-border text-muted-foreground hover:border-primary/40"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <motion.div
              key={`${active}-${i}`}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.04 }}
              className={cn(
                "aspect-[4/3] rounded-2xl border border-border bg-gradient-to-br flex items-end p-4 shadow-soft hover:shadow-card transition-all",
                galleryGradients[i % galleryGradients.length]
              )}
            >
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-primary mb-1">{active}</div>
                <div className="text-xs font-semibold text-muted-foreground">Photo placeholder</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

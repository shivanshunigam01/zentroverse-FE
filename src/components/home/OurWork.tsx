import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { CASE_STUDIES } from "@/data/homeContent";
import { SectionHeader } from "./SectionHeader";

const gradients = [
  "from-brand-purple to-brand-blue",
  "from-primary to-brand-blue",
  "from-brand-blue to-brand-pink",
  "from-emerald-500 to-primary",
  "from-brand-pink to-brand-purple",
];

export const OurWork = () => (
  <section id="portfolio" className="py-16 md:py-24 lg:py-28 bg-background">
    <div className="container">
      <SectionHeader eyebrow="Case Studies" title="Case Studies" />

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {CASE_STUDIES.map((study, i) => (
          <motion.a
            key={study.title}
            href="#contact"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.07 }}
            className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradients[i % gradients.length]} p-6 min-h-[220px] flex flex-col justify-between text-white shadow-card hover:shadow-elegant hover:-translate-y-1 transition-all ${i === 0 ? "lg:row-span-2 lg:min-h-[460px]" : ""}`}
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent_60%)]" />
            <div className="relative flex items-start justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider bg-white/20 backdrop-blur px-3 py-1 rounded-full">
                Case Study
              </span>
              <ArrowUpRight className="h-5 w-5 opacity-70 group-hover:opacity-100 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
            </div>
            <div className="relative">
              <h3 className="text-xl md:text-2xl font-extrabold mb-3 leading-snug">{study.title}</h3>
              <div className="flex flex-wrap gap-2">
                {study.tags.map((tag) => (
                  <span key={tag} className="text-xs font-semibold bg-white/20 backdrop-blur px-2.5 py-1 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </motion.a>
        ))}
      </div>
    </div>
  </section>
);

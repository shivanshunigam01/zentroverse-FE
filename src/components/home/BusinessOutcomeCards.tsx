import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { OUTCOME_CARDS } from "@/data/homeContent";
import { SectionHeader } from "./SectionHeader";

export const BusinessOutcomeCards = () => (
  <section className="py-16 md:py-20 bg-background">
    <div className="container">
      <SectionHeader
        eyebrow="Business Outcomes"
        title="What We Help You Achieve"
        subtitle="Every solution is mapped to a measurable business outcome — not just software features."
      />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {OUTCOME_CARDS.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
            >
              <Link
                to={card.href}
                className="group block h-full rounded-2xl border border-border bg-card p-6 hover:-translate-y-1 hover:shadow-elegant transition-all"
              >
                <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-4`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-extrabold mb-1">{card.title}</h3>
                <p className="text-xs text-primary font-semibold mb-3">Powered by {card.poweredBy}</p>
                <span className="inline-flex items-center gap-1 text-sm font-bold text-muted-foreground group-hover:text-primary transition-colors">
                  Learn more <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  </section>
);

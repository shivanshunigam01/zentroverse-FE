import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Building2 } from "lucide-react";
import { SectionHeader } from "./SectionHeader";
import { CHANNEL_EXPANSION_PILLARS, CHANNEL_EXPANSION_CANONICAL } from "@/data/channelExpansionContent";

export function ChannelExpansionHomeSection() {
  return (
    <section id="channel-expansion" className="py-16 md:py-24 lg:py-28 bg-background border-b border-border/60">
      <div className="container">
        <SectionHeader
          eyebrow="Channel Expansion"
          title="Dealer & Network Development"
          subtitle="For manufacturers, OEMs and brands — scout, recruit and onboard the right dealers, distributors and franchise partners across India."
        />

        <div className="grid lg:grid-cols-2 gap-10 items-center max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative rounded-2xl overflow-hidden border border-border shadow-xl aspect-[16/10] lg:aspect-auto lg:min-h-[320px]"
          >
            <img
              src="/images/channel-expansion/hero.jpg"
              alt="Channel expansion and dealer network development"
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <p className="absolute bottom-4 left-4 right-4 text-white text-sm font-medium">
              Your brand. New markets. The right channel partners.
            </p>
          </motion.div>

          <div>
            <ul className="grid sm:grid-cols-2 gap-2 mb-8">
              {CHANNEL_EXPANSION_PILLARS.map((p) => (
                <li key={p.id} className="flex items-start gap-2 text-sm text-foreground/90">
                  <Building2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  {p.title}
                </li>
              ))}
            </ul>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                to={`${CHANNEL_EXPANSION_CANONICAL}#brand-enquiry`}
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-primary to-brand-blue text-white font-bold px-5 py-3 text-sm hover:opacity-90"
              >
                Discuss expansion requirements
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
              <Link
                to={`${CHANNEL_EXPANSION_CANONICAL}#partner-register`}
                className="inline-flex items-center justify-center rounded-xl border border-primary text-primary font-bold px-5 py-3 text-sm hover:bg-primary/5"
              >
                Register as channel partner
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
import { motion } from "framer-motion";
import {
  ArrowRight, PlayCircle, MessageCircle,
  Sparkles, Bot, ClipboardCheck, Database,
  Store, Users, Wrench, TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const flow = [
  { label: "Lead", Icon: Sparkles },
  { label: "AI Engagement", Icon: Bot },
  { label: "Inspection", Icon: ClipboardCheck },
  { label: "CRM", Icon: Database },
  { label: "Dealer", Icon: Store },
  { label: "Customer", Icon: Users },
  { label: "Service", Icon: Wrench },
  { label: "Upgrade", Icon: TrendingUp },
];

export const EcosystemHero = () => {
  return (
    <section className="relative pt-32 md:pt-40 pb-24 overflow-hidden hero-bg">
      <div className="absolute -top-20 -left-20 w-[28rem] h-[28rem] bg-brand-purple/20 rounded-full blur-3xl animate-float" />
      <div className="absolute top-20 -right-20 w-[28rem] h-[28rem] bg-primary/20 rounded-full blur-3xl animate-float-delayed" />
      <div className="absolute inset-0 grid-pattern opacity-40" />

      <div className="container relative text-center max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 backdrop-blur px-4 py-1.5 text-xs font-semibold mb-6 shadow-soft"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
          Zentroverse Global Pvt Ltd
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="text-4xl md:text-6xl lg:text-7xl font-extrabold leading-[1.05] mb-6"
        >
          India's First{" "}
          <span className="gradient-brand-text">Automotive Intelligence</span>{" "}
          Ecosystem
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="text-lg md:text-xl text-muted-foreground mb-8 max-w-3xl mx-auto"
        >
          AI Powered Lead Management, Inspection, CRM, Automation, Marketplace,
          Tracking, Marketing & Dealer Growth Platform — all in one connected stack.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-3 justify-center mb-12"
        >
          <Button variant="hero" size="xl" asChild>
            <a href="#enquiry">Book Demo <ArrowRight /></a>
          </Button>
          <Button variant="outline-brand" size="xl" asChild>
            <a href="#products"><PlayCircle /> Explore Products</a>
          </Button>
          <Button variant="outline" size="xl" asChild>
            <a href="#enquiry"><MessageCircle /> Talk To Expert</a>
          </Button>
        </motion.div>

        {/* Flow visual */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          className="glass-card rounded-2xl p-5 md:p-6"
        >
          <div className="text-xs uppercase tracking-widest text-muted-foreground mb-4">
            The Zentroverse Flow
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 md:gap-3">
            {flow.map((step, i) => (
              <div key={step} className="flex items-center gap-2 md:gap-3">
                <motion.div
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 3, repeat: Infinity, delay: i * 0.2 }}
                  className="px-3 md:px-4 py-1.5 md:py-2 rounded-full bg-gradient-primary text-primary-foreground text-xs md:text-sm font-semibold shadow-brand"
                >
                  {step}
                </motion.div>
                {i < flow.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5 md:h-4 md:w-4 text-muted-foreground" />
                )}
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

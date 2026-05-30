import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";

const steps = [
  { label: "Lead Generated", note: "Inbound or outbound" },
  { label: "ZentroADS", note: "Performance marketing" },
  { label: "ZentroFlow", note: "Lead engagement engine" },
  { label: "ZentroBOT", note: "WhatsApp automation" },
  { label: "ZentroDIAL", note: "AI calling & follow-up" },
  { label: "ZentroTRACK", note: "Field team execution" },
  { label: "Sales Closure", note: "Deal won" },
  { label: "ZentroSURE", note: "Inspection & certification" },
  { label: "ZentroOS", note: "ERP · CRM · DMS" },
  { label: "ZentroSIGHT", note: "Analytics & intelligence" },
  { label: "Repeat Sale", note: "Lifecycle loop" },
];

export const EcosystemFlow = () => (
  <section className="py-24 md:py-32 bg-background relative overflow-hidden">
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40rem] h-[40rem] bg-primary/5 rounded-full blur-3xl" />
    <div className="container relative">
      <div className="text-center max-w-2xl mx-auto mb-14">
        <div className="text-xs uppercase tracking-widest text-primary font-bold mb-3">How It Works</div>
        <h2 className="text-3xl md:text-5xl font-extrabold">
          The connected <span className="gradient-brand-text">ecosystem flow</span>
        </h2>
      </div>

      <div className="max-w-md mx-auto flex flex-col items-center">
        {steps.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.04 }}
            className="w-full flex flex-col items-center"
          >
            <div className="w-full rounded-xl border border-border bg-card px-5 py-3 shadow-soft flex items-center justify-between hover:border-primary/40 transition-colors">
              <span className="font-bold">{s.label}</span>
              <span className="text-xs text-muted-foreground">{s.note}</span>
            </div>
            {i < steps.length - 1 && (
              <ChevronDown className="h-5 w-5 text-primary/60 my-1" />
            )}
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

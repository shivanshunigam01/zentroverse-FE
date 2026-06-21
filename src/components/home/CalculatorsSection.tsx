import { useState } from "react";
import { z } from "zod";
import { motion } from "framer-motion";
import { Calculator, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { submitLead } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { CALCULATORS } from "@/data/homeContent";
import { SectionHeader } from "./SectionHeader";

type CalcId = (typeof CALCULATORS)[number]["id"];

const leadSchema = z.object({
  name: z.string().trim().min(2),
  mobile: z.string().trim().min(6),
  email: z.string().trim().email(),
});

function compute(id: CalcId, inputs: Record<string, number>) {
  switch (id) {
    case "lead-conversion": {
      const leads = inputs.leads ?? 100;
      const rate = (inputs.rate ?? 5) / 100;
      const improved = (inputs.improved ?? 15) / 100;
      const before = leads * rate;
      const after = leads * improved;
      return { summary: `Estimated additional conversions: ${Math.round(after - before)}/month`, value: Math.round(after - before) };
    }
    case "marketing-roi": {
      const spend = inputs.spend ?? 50000;
      const revenue = inputs.revenue ?? 200000;
      return { summary: `ROI: ${(((revenue - spend) / spend) * 100).toFixed(0)}% on ₹${spend.toLocaleString("en-IN")} spend`, value: revenue - spend };
    }
    case "funnel-leakage": {
      const top = inputs.top ?? 1000;
      const mid = inputs.mid ?? 300;
      const bottom = inputs.bottom ?? 80;
      const lost = top - bottom;
      return { summary: `Potential leads lost in funnel: ${lost} (${((lost / top) * 100).toFixed(0)}%)`, value: lost };
    }
    case "network-roi": {
      const dealers = inputs.dealers ?? 10;
      const avg = inputs.avg ?? 500000;
      return { summary: `Projected annual revenue from ${dealers} dealers: ₹${(dealers * avg).toLocaleString("en-IN")}`, value: dealers * avg };
    }
    case "whatsapp-savings": {
      const hours = inputs.hours ?? 40;
      const cost = inputs.cost ?? 500;
      return { summary: `Monthly savings: ₹${(hours * cost).toLocaleString("en-IN")} (${hours} staff-hours)`, value: hours * cost };
    }
    default:
      return { summary: "Result ready", value: 0 };
  }
}

const CALC_FIELDS: Record<CalcId, { key: string; label: string; default: number }[]> = {
  "lead-conversion": [
    { key: "leads", label: "Monthly leads", default: 100 },
    { key: "rate", label: "Current conversion %", default: 5 },
    { key: "improved", label: "Target conversion %", default: 15 },
  ],
  "marketing-roi": [
    { key: "spend", label: "Monthly ad spend (₹)", default: 50000 },
    { key: "revenue", label: "Revenue attributed (₹)", default: 200000 },
  ],
  "funnel-leakage": [
    { key: "top", label: "Top-of-funnel leads", default: 1000 },
    { key: "mid", label: "Qualified leads", default: 300 },
    { key: "bottom", label: "Closed deals", default: 80 },
  ],
  "network-roi": [
    { key: "dealers", label: "New dealers planned", default: 10 },
    { key: "avg", label: "Avg annual revenue/dealer (₹)", default: 500000 },
  ],
  "whatsapp-savings": [
    { key: "hours", label: "Hours saved/month", default: 40 },
    { key: "cost", label: "Cost per hour (₹)", default: 500 },
  ],
};

export const CalculatorsSection = () => {
  const [active, setActive] = useState<CalcId | null>(null);
  const [inputs, setInputs] = useState<Record<string, number>>({});
  const [result, setResult] = useState<{ summary: string } | null>(null);
  const [showLead, setShowLead] = useState(false);
  const [lead, setLead] = useState({ name: "", mobile: "", email: "" });
  const [loading, setLoading] = useState(false);

  const openCalc = (id: CalcId) => {
    const fields = CALC_FIELDS[id];
    const defaults: Record<string, number> = {};
    fields.forEach((f) => { defaults[f.key] = f.default; });
    setInputs(defaults);
    setResult(null);
    setShowLead(false);
    setActive(id);
  };

  const runCalc = () => {
    if (!active) return;
    const r = compute(active, inputs);
    setResult(r);
    setShowLead(true);
  };

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = leadSchema.safeParse(lead);
    if (!parsed.success) {
      toast({ title: "Enter valid details", variant: "destructive" });
      return;
    }
    setLoading(true);
    const calc = CALCULATORS.find((c) => c.id === active);
    const res = await submitLead({
      name: parsed.data.name,
      phone: parsed.data.mobile,
      email: parsed.data.email,
      form_type: "calculator",
      calculator_type: active ?? undefined,
      product_interest: calc?.title ?? null,
      message: result?.summary ?? null,
      source: "website-calculator",
    });
    setLoading(false);
    if (!res.ok) {
      toast({ title: "Could not submit", description: res.message, variant: "destructive" });
      return;
    }
    trackEvent("Calculator Completed", { calculator: active ?? "" });
    trackEvent("Lead Form Submitted", { form_type: "calculator" });
    toast({ title: "Full report request sent!", description: "We'll email your detailed report shortly." });
    setActive(null);
  };

  return (
    <section id="calculators" className="py-16 md:py-24 bg-background">
      <div className="container">
        <SectionHeader
          eyebrow="Tools"
          title="Business Growth Calculators"
          subtitle="Run a quick estimate — then submit your details to receive the full report from our team."
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CALCULATORS.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
              <Card className="h-full hover:shadow-elegant transition-shadow cursor-pointer" onClick={() => openCalc(c.id as CalcId)}>
                <CardHeader>
                  <Calculator className="h-8 w-8 text-primary mb-2" />
                  <CardTitle className="text-lg">{c.title}</CardTitle>
                </CardHeader>
                <CardContent><p className="text-sm text-muted-foreground">{c.desc}</p></CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{CALCULATORS.find((c) => c.id === active)?.title}</DialogTitle>
          </DialogHeader>
          {!showLead ? (
            <div className="space-y-4">
              {active && CALC_FIELDS[active].map((f) => (
                <div key={f.key} className="space-y-1.5">
                  <Label>{f.label}</Label>
                  <Input
                    type="number"
                    value={inputs[f.key] ?? f.default}
                    onChange={(e) => setInputs((p) => ({ ...p, [f.key]: Number(e.target.value) }))}
                  />
                </div>
              ))}
              <Button variant="hero" className="w-full" onClick={runCalc}>Calculate</Button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm font-semibold text-primary bg-primary/10 p-3 rounded-lg">{result?.summary}</p>
              <p className="text-sm text-muted-foreground">Submit your details to receive the full report.</p>
              <form onSubmit={submitReport} className="space-y-3">
                <Input placeholder="Name *" value={lead.name} onChange={(e) => setLead((l) => ({ ...l, name: e.target.value }))} />
                <Input placeholder="Mobile *" value={lead.mobile} onChange={(e) => setLead((l) => ({ ...l, mobile: e.target.value }))} />
                <Input placeholder="Email *" type="email" value={lead.email} onChange={(e) => setLead((l) => ({ ...l, email: e.target.value }))} />
                <Button type="submit" variant="hero" className="w-full" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Get Full Report"}
                </Button>
              </form>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};

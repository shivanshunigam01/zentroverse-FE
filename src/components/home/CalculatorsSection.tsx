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
import { submitLead } from "@/lib/leadsApi";
import { trackEvent } from "@/lib/analytics";
import { CALCULATORS } from "@/data/homeContent";
import { SectionHeader } from "./SectionHeader";

type CalcId = (typeof CALCULATORS)[number]["id"];

type CalcField = { key: string; label: string; default: number; min?: number; max?: number };

type CalcResult = { summary: string; value: number };

const CALC_FIELDS: Record<CalcId, CalcField[]> = {
  "lead-conversion": [
    { key: "leads", label: "Monthly leads", default: 100, min: 1 },
    { key: "rate", label: "Current conversion %", default: 5, min: 0.1, max: 100 },
    { key: "improved", label: "Target conversion %", default: 15, min: 0.1, max: 100 },
  ],
  "marketing-roi": [
    { key: "spend", label: "Monthly ad spend (₹)", default: 50000, min: 1 },
    { key: "revenue", label: "Revenue attributed (₹)", default: 200000, min: 0 },
  ],
  "funnel-leakage": [
    { key: "top", label: "Top-of-funnel leads", default: 1000, min: 1 },
    { key: "mid", label: "Qualified leads", default: 300, min: 0 },
    { key: "bottom", label: "Closed deals", default: 80, min: 0 },
  ],
  "network-roi": [
    { key: "dealers", label: "New dealers planned", default: 10, min: 1 },
    { key: "avg", label: "Avg annual revenue/dealer (₹)", default: 500000, min: 1 },
  ],
  "whatsapp-savings": [
    { key: "hours", label: "Hours saved/month", default: 40, min: 1 },
    { key: "cost", label: "Cost per hour (₹)", default: 500, min: 1 },
  ],
  "marketing-budget": [
    { key: "budget", label: "Total monthly budget (₹)", default: 100000, min: 1000 },
    { key: "cpl", label: "Expected cost per lead (₹)", default: 250, min: 1 },
    { key: "metaPct", label: "Meta Ads allocation %", default: 40, min: 0, max: 100 },
  ],
  "crm-roi": [
    { key: "leads", label: "Monthly leads", default: 200, min: 1 },
    { key: "lift", label: "Expected conversion lift %", default: 20, min: 1, max: 200 },
    { key: "avgDeal", label: "Average deal value (₹)", default: 50000, min: 1 },
    { key: "baseRate", label: "Current conversion %", default: 8, min: 0.1, max: 100 },
  ],
  "erp-roi": [
    { key: "staffHours", label: "Manual hours saved/month", default: 60, min: 1 },
    { key: "hourlyCost", label: "Cost per hour (₹)", default: 400, min: 1 },
    { key: "errorSavings", label: "Monthly error/rework savings (₹)", default: 25000, min: 0 },
  ],
  "dealer-expansion-roi": [
    { key: "dealers", label: "New dealers to appoint", default: 15, min: 1 },
    { key: "costPerDealer", label: "Onboarding cost per dealer (₹)", default: 75000, min: 1 },
    { key: "yearOneRev", label: "Avg year-1 revenue per dealer (₹)", default: 800000, min: 1 },
  ],
};

function parseInputs(fields: CalcField[], raw: Record<string, number>): Record<string, number> | null {
  const out: Record<string, number> = {};
  for (const f of fields) {
    const v = raw[f.key];
    if (v == null || Number.isNaN(v) || !Number.isFinite(v)) {
      toast({ title: "Invalid input", description: `Enter a valid number for ${f.label}.`, variant: "destructive" });
      return null;
    }
    if (f.min != null && v < f.min) {
      toast({ title: "Invalid input", description: `${f.label} must be at least ${f.min}.`, variant: "destructive" });
      return null;
    }
    if (f.max != null && v > f.max) {
      toast({ title: "Invalid input", description: `${f.label} must be at most ${f.max}.`, variant: "destructive" });
      return null;
    }
    out[f.key] = v;
  }
  return out;
}

function compute(id: CalcId, inputs: Record<string, number>): CalcResult | null {
  switch (id) {
    case "lead-conversion": {
      const { leads, rate, improved } = inputs;
      if (improved <= rate) {
        toast({ title: "Invalid input", description: "Target conversion must be higher than current conversion.", variant: "destructive" });
        return null;
      }
      const before = leads * (rate / 100);
      const after = leads * (improved / 100);
      const extra = Math.round(after - before);
      return { summary: `Estimated additional conversions: ${extra}/month`, value: extra };
    }
    case "marketing-roi": {
      const { spend, revenue } = inputs;
      const roi = ((revenue - spend) / spend) * 100;
      return { summary: `ROI: ${roi.toFixed(0)}% on ₹${spend.toLocaleString("en-IN")} spend`, value: revenue - spend };
    }
    case "funnel-leakage": {
      const { top, mid, bottom } = inputs;
      if (mid > top || bottom > mid) {
        toast({ title: "Invalid funnel", description: "Qualified ≤ top and closed ≤ qualified.", variant: "destructive" });
        return null;
      }
      const lost = top - bottom;
      return { summary: `Potential leads lost in funnel: ${lost} (${((lost / top) * 100).toFixed(0)}%)`, value: lost };
    }
    case "network-roi": {
      const { dealers, avg } = inputs;
      const total = dealers * avg;
      return { summary: `Projected annual revenue from ${dealers} dealers: ₹${total.toLocaleString("en-IN")}`, value: total };
    }
    case "whatsapp-savings": {
      const { hours, cost } = inputs;
      const savings = hours * cost;
      return { summary: `Monthly savings: ₹${savings.toLocaleString("en-IN")} (${hours} staff-hours)`, value: savings };
    }
    case "marketing-budget": {
      const { budget, cpl, metaPct } = inputs;
      const metaSpend = budget * (metaPct / 100);
      const googleSpend = budget - metaSpend;
      const estLeads = Math.floor(budget / cpl);
      return {
        summary: `~${estLeads} leads/month · Meta ₹${Math.round(metaSpend).toLocaleString("en-IN")} · Google ₹${Math.round(googleSpend).toLocaleString("en-IN")}`,
        value: estLeads,
      };
    }
    case "crm-roi": {
      const { leads, lift, avgDeal, baseRate } = inputs;
      const current = leads * (baseRate / 100) * avgDeal;
      const improved = leads * (baseRate / 100) * (1 + lift / 100) * avgDeal;
      const gain = Math.round(improved - current);
      return { summary: `Estimated monthly revenue lift: ₹${gain.toLocaleString("en-IN")}`, value: gain };
    }
    case "erp-roi": {
      const { staffHours, hourlyCost, errorSavings } = inputs;
      const labor = staffHours * hourlyCost;
      const total = labor + errorSavings;
      return { summary: `Estimated monthly savings: ₹${total.toLocaleString("en-IN")}`, value: total };
    }
    case "dealer-expansion-roi": {
      const { dealers, costPerDealer, yearOneRev } = inputs;
      const investment = dealers * costPerDealer;
      const revenue = dealers * yearOneRev;
      const roi = ((revenue - investment) / investment) * 100;
      return {
        summary: `Year-1 ROI: ${roi.toFixed(0)}% · Revenue ₹${revenue.toLocaleString("en-IN")} vs investment ₹${investment.toLocaleString("en-IN")}`,
        value: revenue - investment,
      };
    }
    default:
      return null;
  }
}

const leadSchema = z.object({
  name: z.string().trim().min(2),
  mobile: z.string().trim().min(6),
  email: z.string().trim().email(),
});

export const CalculatorsSection = () => {
  const [active, setActive] = useState<CalcId | null>(null);
  const [inputs, setInputs] = useState<Record<string, number>>({});
  const [result, setResult] = useState<CalcResult | null>(null);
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
    setLead({ name: "", mobile: "", email: "" });
    setActive(id);
  };

  const runCalc = () => {
    if (!active) return;
    const fields = CALC_FIELDS[active];
    const parsed = parseInputs(fields, inputs);
    if (!parsed) return;
    const r = compute(active, parsed);
    if (!r) return;
    setResult(r);
    setShowLead(true);
    trackEvent("Calculator Started", { calculator: active });
  };

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = leadSchema.safeParse(lead);
    if (!parsed.success) {
      toast({ title: "Enter valid name, mobile and email", variant: "destructive" });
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
      report_summary: result?.summary ?? null,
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

  const handleInputChange = (key: string, value: string, fallback: number) => {
    if (value === "" || value === "-") {
      setInputs((p) => ({ ...p, [key]: NaN }));
      return;
    }
    const n = Number(value);
    setInputs((p) => ({ ...p, [key]: n }));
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
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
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
                    min={f.min}
                    max={f.max}
                    value={Number.isNaN(inputs[f.key]) ? "" : (inputs[f.key] ?? f.default)}
                    onChange={(e) => handleInputChange(f.key, e.target.value, f.default)}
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

import { useState } from "react";
import { z } from "zod";
import { Briefcase, Loader2, Send, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { submitLead } from "@/integrations/supabase/client";
import { trackLeadConversion } from "@/lib/leadConversion";
import { EnquirySuccessDialog } from "@/components/forms/EnquirySuccessDialog";
import {
  CHANNEL_SECTORS,
  INVESTMENT_RANGES,
  PARTNER_CATEGORIES,
} from "@/data/channelExpansionContent";
import { cn } from "@/lib/utils";
import { siteFormFieldClass, siteFormGridClass, siteFormSubmitClass } from "@/lib/formControlStyles";

const brandSchema = z.object({
  company: z.string().trim().min(2),
  sector: z.string().min(1),
  territories: z.string().trim().min(2),
  requirements: z.string().trim().min(2),
  name: z.string().trim().min(2),
  phone: z.string().trim().min(6),
  email: z.string().trim().email(),
});

const partnerSchema = z.object({
  name: z.string().trim().min(2),
  phone: z.string().trim().min(6),
  email: z.string().trim().email(),
  location: z.string().trim().min(2),
  background: z.string().trim().min(2),
  category: z.string().min(1),
  infrastructure: z.string().trim().min(2),
  investment: z.string().min(1),
});

const fieldClass = cn("h-11 bg-background", siteFormFieldClass);
const submitBtnClass = cn("mt-auto", siteFormSubmitClass);
const labelClass = "text-xs font-semibold uppercase tracking-wide text-foreground/80";

function FormShell({
  icon: Icon,
  title,
  description,
  children,
  accent = "primary",
}: {
  icon: typeof Briefcase;
  title: string;
  description: string;
  children: React.ReactNode;
  accent?: "primary" | "brand";
}) {
  return (
    <div
      className={cn(
        "flex h-full w-full min-w-0 max-w-full flex-col rounded-2xl border border-border/80 bg-card shadow-elegant overflow-hidden",
        "ring-1 ring-black/[0.03]",
      )}
    >
      <div
        className={cn(
          "h-1 w-full",
          accent === "primary"
            ? "bg-gradient-to-r from-primary via-brand-blue to-brand-purple"
            : "bg-gradient-to-r from-brand-purple via-brand-blue to-primary",
        )}
      />
      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-6 md:p-8">
        <div className="mb-6 flex items-start gap-3 border-b border-border/60 pb-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary sm:h-11 sm:w-11">
            <Icon className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-extrabold tracking-tight text-foreground break-words sm:text-lg">{title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground break-words">{description}</p>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ChannelExpansionBrandForm() {
  const [loading, setLoading] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [form, setForm] = useState({
    company: "",
    sector: "",
    territories: "",
    requirements: "",
    name: "",
    phone: "",
    email: "",
  });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = brandSchema.safeParse(form);
    if (!parsed.success) {
      toast({ title: "Check the form", description: parsed.error.issues[0]?.message, variant: "destructive" });
      return;
    }
    setLoading(true);
    const d = parsed.data;
    const message = [
      `Company: ${d.company}`,
      `Sector: ${d.sector}`,
      `Target territories: ${d.territories}`,
      `Partner requirements: ${d.requirements}`,
    ].join("\n");
    const result = await submitLead({
      name: d.name,
      phone: d.phone,
      email: d.email,
      company_name: d.company,
      business_type: d.sector,
      product_interest: "Channel Expansion — Brand",
      message,
      form_type: "channel-expansion-brand",
      source: "channel-expansion-landing",
      report_data: JSON.stringify({ ...d, intent: "brand" }),
    });
    setLoading(false);
    if (!result.ok) {
      toast({ title: "Could not submit", description: result.message, variant: "destructive" });
      return;
    }
    trackLeadConversion({ form_type: "channel-expansion-brand", source: "channel-expansion-landing" });
    setSuccessOpen(true);
    setForm({ company: "", sector: "", territories: "", requirements: "", name: "", phone: "", email: "" });
  };

  return (
    <>
      <EnquirySuccessDialog
        open={successOpen}
        onOpenChange={setSuccessOpen}
        description="Our expansion team will contact you within 1–2 business days."
      />
      <FormShell
        icon={Briefcase}
        title="Discuss Your Expansion Requirements"
        description="For manufacturers, OEMs and brands seeking channel partner recruitment."
      >
        <form onSubmit={onSubmit} className="flex w-full min-w-0 flex-1 flex-col gap-4">
          <div className={siteFormGridClass}>
            <div className="space-y-2 sm:col-span-2">
              <Label className={labelClass}>Company name *</Label>
              <Input className={fieldClass} value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label className={labelClass}>Sector *</Label>
              <Select value={form.sector} onValueChange={(v) => setForm({ ...form, sector: v })}>
                <SelectTrigger className={fieldClass}>
                  <SelectValue placeholder="Select sector" />
                </SelectTrigger>
                <SelectContent>
                  {CHANNEL_SECTORS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className={labelClass}>Contact person *</Label>
              <Input className={fieldClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label className={labelClass}>Target territories *</Label>
              <Input
                className={fieldClass}
                placeholder="e.g. North India, Tier-2 cities in Bihar & Jharkhand"
                value={form.territories}
                onChange={(e) => setForm({ ...form, territories: e.target.value })}
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label className={labelClass}>Partner requirements *</Label>
              <Textarea
                rows={4}
                className="min-h-[100px] w-full min-w-0 max-w-full resize-y bg-background"
                placeholder="Dealer count, capex criteria, product lines, timeline…"
                value={form.requirements}
                onChange={(e) => setForm({ ...form, requirements: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label className={labelClass}>Phone *</Label>
              <Input className={fieldClass} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label className={labelClass}>Business email *</Label>
              <Input type="email" className={fieldClass} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
          </div>
          <Button type="submit" variant="hero" size="lg" className={submitBtnClass} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
            {loading ? "Submitting…" : "Discuss Your Expansion Requirements"}
          </Button>
        </form>
      </FormShell>
    </>
  );
}

export function ChannelExpansionPartnerForm() {
  const [loading, setLoading] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    location: "",
    background: "",
    category: "",
    infrastructure: "",
    investment: "",
  });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = partnerSchema.safeParse(form);
    if (!parsed.success) {
      toast({ title: "Check the form", description: parsed.error.issues[0]?.message, variant: "destructive" });
      return;
    }
    setLoading(true);
    const d = parsed.data;
    const message = [
      `Location: ${d.location}`,
      `Category interest: ${d.category}`,
      `Business background: ${d.background}`,
      `Infrastructure: ${d.infrastructure}`,
      `Investment range: ${d.investment}`,
    ].join("\n");
    const result = await submitLead({
      name: d.name,
      phone: d.phone,
      email: d.email,
      city: d.location,
      business_type: d.category,
      product_interest: "Channel Expansion — Partner",
      message,
      form_type: "channel-expansion-partner",
      source: "channel-expansion-landing",
      report_data: JSON.stringify({ ...d, intent: "partner" }),
    });
    setLoading(false);
    if (!result.ok) {
      toast({ title: "Could not submit", description: result.message, variant: "destructive" });
      return;
    }
    trackLeadConversion({ form_type: "channel-expansion-partner", source: "channel-expansion-landing" });
    setSuccessOpen(true);
    setForm({
      name: "",
      phone: "",
      email: "",
      location: "",
      background: "",
      category: "",
      infrastructure: "",
      investment: "",
    });
  };

  return (
    <>
      <EnquirySuccessDialog
        open={successOpen}
        onOpenChange={setSuccessOpen}
        title="Registration received!"
        description="We will review your profile and reach out when opportunities match."
      />
      <FormShell
        icon={UserPlus}
        accent="brand"
        title="Register as a Prospective Channel Partner"
        description="For dealers, distributors, franchisees and retailers exploring partnerships."
      >
        <form onSubmit={onSubmit} className="flex w-full min-w-0 flex-1 flex-col gap-4">
          <div className={siteFormGridClass}>
            <div className="space-y-2">
              <Label className={labelClass}>Full name *</Label>
              <Input className={fieldClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label className={labelClass}>Location (city / state) *</Label>
              <Input className={fieldClass} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label className={labelClass}>Business background *</Label>
              <Textarea
                rows={3}
                className="min-h-[88px] w-full min-w-0 max-w-full resize-y bg-background"
                value={form.background}
                onChange={(e) => setForm({ ...form, background: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label className={labelClass}>Category interest *</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger className={fieldClass}>
                  <SelectValue placeholder="Partner type" />
                </SelectTrigger>
                <SelectContent>
                  {PARTNER_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className={labelClass}>Investment range *</Label>
              <Select value={form.investment} onValueChange={(v) => setForm({ ...form, investment: v })}>
                <SelectTrigger className={fieldClass}>
                  <SelectValue placeholder="Select range" />
                </SelectTrigger>
                <SelectContent>
                  {INVESTMENT_RANGES.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label className={labelClass}>Infrastructure & facilities *</Label>
              <Textarea
                rows={3}
                className="min-h-[88px] w-full min-w-0 max-w-full resize-y bg-background"
                placeholder="Showroom, warehouse, service bay, staff strength…"
                value={form.infrastructure}
                onChange={(e) => setForm({ ...form, infrastructure: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label className={labelClass}>Phone *</Label>
              <Input className={fieldClass} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label className={labelClass}>Email *</Label>
              <Input type="email" className={fieldClass} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
          </div>
          <Button type="submit" variant="hero" size="lg" className={submitBtnClass} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
            {loading ? "Submitting…" : "Register as Prospective Channel Partner"}
          </Button>
        </form>
      </FormShell>
    </>
  );
}
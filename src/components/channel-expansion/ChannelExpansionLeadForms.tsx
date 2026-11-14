import { useState } from "react";
import { z } from "zod";
import { Loader2, Send } from "lucide-react";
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
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-card">
      <h3 className="text-lg font-extrabold">Discuss Your Expansion Requirements</h3>
      <p className="text-sm text-muted-foreground">For manufacturers, OEMs and brands seeking channel partner recruitment.</p>
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Company name *</Label>
          <Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
        </div>
        <div className="space-y-1.5">
          <Label>Sector *</Label>
          <Select value={form.sector} onValueChange={(v) => setForm({ ...form, sector: v })}>
            <SelectTrigger><SelectValue placeholder="Select sector" /></SelectTrigger>
            <SelectContent>
              {CHANNEL_SECTORS.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Contact person *</Label>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Target territories *</Label>
          <Input
            placeholder="e.g. North India, Tier-2 cities in Bihar & Jharkhand"
            value={form.territories}
            onChange={(e) => setForm({ ...form, territories: e.target.value })}
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Partner requirements *</Label>
          <Textarea
            rows={3}
            placeholder="Dealer count, capex criteria, product lines, timeline…"
            value={form.requirements}
            onChange={(e) => setForm({ ...form, requirements: e.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Phone *</Label>
          <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <div className="space-y-1.5">
          <Label>Business email *</Label>
          <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
      </div>
      <Button type="submit" variant="hero" className="w-full" disabled={loading}>
        {loading ? <Loader2 className="animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
        {loading ? "Submitting…" : "Discuss Your Expansion Requirements"}
      </Button>
    </form>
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
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-card">
      <h3 className="text-lg font-extrabold">Register as a Prospective Channel Partner</h3>
      <p className="text-sm text-muted-foreground">For dealers, distributors, franchisees and retailers exploring partnerships.</p>
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Full name *</Label>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div className="space-y-1.5">
          <Label>Location (city / state) *</Label>
          <Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Business background *</Label>
          <Textarea rows={2} value={form.background} onChange={(e) => setForm({ ...form, background: e.target.value })} />
        </div>
        <div className="space-y-1.5">
          <Label>Category interest *</Label>
          <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
            <SelectTrigger><SelectValue placeholder="Partner type" /></SelectTrigger>
            <SelectContent>
              {PARTNER_CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Investment range *</Label>
          <Select value={form.investment} onValueChange={(v) => setForm({ ...form, investment: v })}>
            <SelectTrigger><SelectValue placeholder="Select range" /></SelectTrigger>
            <SelectContent>
              {INVESTMENT_RANGES.map((r) => (
                <SelectItem key={r} value={r}>{r}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Infrastructure & facilities *</Label>
          <Textarea
            rows={2}
            placeholder="Showroom, warehouse, service bay, staff strength…"
            value={form.infrastructure}
            onChange={(e) => setForm({ ...form, infrastructure: e.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Phone *</Label>
          <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <div className="space-y-1.5">
          <Label>Email *</Label>
          <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
      </div>
      <Button type="submit" variant="outline-brand" className="w-full" disabled={loading}>
        {loading ? <Loader2 className="animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
        {loading ? "Submitting…" : "Register as Prospective Channel Partner"}
      </Button>
    </form>
    </>
  );
}
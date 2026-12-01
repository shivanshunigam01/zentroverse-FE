import { useState } from "react";
import { z } from "zod";
import { Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { submitLead } from "@/integrations/supabase/client";
import { trackLeadConversion } from "@/lib/leadConversion";
import { EnquirySuccessDialog } from "@/components/forms/EnquirySuccessDialog";
import { siteFormClass, siteFormGridClass, siteFormSubmitClass } from "@/lib/formControlStyles";
import { cn } from "@/lib/utils";

const schema = z.object({
  name: z.string().trim().min(2),
  phone: z.string().trim().min(6),
  email: z.string().trim().email(),
  message: z.string().max(2000).optional(),
});

type Props = {
  productInterest: string;
  source?: string;
  compact?: boolean;
};

export const SolutionLeadForm = ({ productInterest, source = "solution-page", compact }: Props) => {
  const [loading, setLoading] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", message: "" });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast({ title: "Please check the form", variant: "destructive" });
      return;
    }
    setLoading(true);
    const result = await submitLead({
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email,
      product_interest: productInterest,
      message: parsed.data.message || null,
      form_type: "solution",
      source,
    });
    setLoading(false);
    if (!result.ok) {
      toast({ title: "Could not submit", description: result.message, variant: "destructive" });
      return;
    }
    trackLeadConversion({
      form_type: "solution",
      product: productInterest,
      source,
    });
    setSuccessOpen(true);
    setForm({ name: "", phone: "", email: "", message: "" });
  };

  return (
    <>
      <EnquirySuccessDialog
        open={successOpen}
        onOpenChange={setSuccessOpen}
        description="We've received your request. Our team will contact you within 24 hours."
      />
    <form
      onSubmit={onSubmit}
      className={cn(siteFormClass, compact ? siteFormGridClass : "grid grid-cols-1 gap-3")}
    >
      <div className="space-y-1.5">
        <Label>Name *</Label>
        <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
      </div>
      <div className="space-y-1.5">
        <Label>Mobile *</Label>
        <Input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} required />
      </div>
      <div className={`space-y-1.5 ${compact ? "sm:col-span-2" : ""}`}>
        <Label>Email *</Label>
        <Input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required />
      </div>
      {!compact && (
        <div className="space-y-1.5">
          <Label>Message</Label>
          <Textarea rows={3} value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} />
        </div>
      )}
      <div className={compact ? "sm:col-span-2" : ""}>
        <Button type="submit" variant="hero" className={siteFormSubmitClass} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          Request Consultation
        </Button>
      </div>
    </form>
    </>
  );
};

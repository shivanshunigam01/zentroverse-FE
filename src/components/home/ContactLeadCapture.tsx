import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { z } from "zod";
import { motion } from "framer-motion";
import { Calendar, Loader2, MessageCircle, Phone, Send, CheckCircle2, MapPin } from "lucide-react";
import { useCompanySection } from "@/hooks/useCmsSections";
import { getGoogleMapsPlaceUrl } from "@/lib/googleBusiness";
import { GoogleBusinessMapEmbed } from "@/components/google/GoogleBusinessMapEmbed";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { submitLead } from "@/integrations/supabase/client";
import { trackLeadConversion, trackCallClick, trackWhatsAppClick } from "@/lib/leadConversion";
import { useSiteContact } from "@/hooks/useSiteContact";
import { telHref, whatsAppHref } from "@/lib/siteContact";
import { SectionHeader } from "./SectionHeader";
import { EnquiryServicesField } from "@/components/forms/EnquiryServicesField";
import { EnquirySuccessDialog } from "@/components/forms/EnquirySuccessDialog";
import { formatEnquiryServices } from "@/data/enquiryServices";
import { siteFormCardClass, siteFormGridClass, siteFormSubmitClass } from "@/lib/formControlStyles";
import { cn } from "@/lib/utils";

const schema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(120),
  mobile: z.string().trim().min(6, "Enter a valid mobile").max(20),
  email: z.string().trim().email("Enter a valid email").max(254),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  requirement: z.string().max(2000).optional().or(z.literal("")),
});

type ContactLeadCaptureProps = {
  /** Full-width Google Maps embed (contact page). */
  showMapEmbed?: boolean;
};

export const ContactLeadCapture = ({ showMapEmbed = false }: ContactLeadCaptureProps) => {
  const location = useLocation();
  const contact = useSiteContact();
  const { company } = useCompanySection();
  const mapsUrl = getGoogleMapsPlaceUrl(company.googleBusinessUrl);
  const [loading, setLoading] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [services, setServices] = useState<string[]>([]);
  const [form, setForm] = useState({
    name: "", mobile: "", email: "", company: "", requirement: "",
  });

  const update = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    const interest = new URLSearchParams(location.search).get("interest");
    if (!interest) return;
    setForm((f) => ({
      ...f,
      requirement: f.requirement.trim()
        ? f.requirement
        : `I'm interested in ${interest}. Please share pricing and next steps.`,
    }));
  }, [location.search]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast({
        title: "Please check the form",
        description: parsed.error.issues[0]?.message ?? "Invalid input",
        variant: "destructive",
      });
      return;
    }
    const hasServices = services.length > 0;
    const hasRequirement = Boolean(parsed.data.requirement?.trim());
    if (!hasServices && !hasRequirement) {
      toast({
        title: "Tell us what you need",
        description: "Select at least one service or describe your requirement below.",
        variant: "destructive",
      });
      return;
    }
    setLoading(true);
    const serviceLine = hasServices ? `Services: ${formatEnquiryServices(services)}` : null;
    const result = await submitLead({
      name: parsed.data.name,
      phone: parsed.data.mobile,
      email: parsed.data.email,
      company_name: parsed.data.company || null,
      product_interest: hasServices ? formatEnquiryServices(services) : null,
      message: [serviceLine, parsed.data.company && `Company: ${parsed.data.company}`, parsed.data.requirement]
        .filter(Boolean)
        .join("\n\n") || null,
      form_type: "contact",
      source: "website",
    });
    setLoading(false);
    if (!result.ok) {
      toast({
        title: "Could not submit",
        description: result.message,
        variant: "destructive",
      });
      return;
    }
    trackLeadConversion({ form_type: "contact", source: "website" });
    setSuccessOpen(true);
    setForm({ name: "", mobile: "", email: "", company: "", requirement: "" });
    setServices([]);
  };

  return (
    <>
      <EnquirySuccessDialog open={successOpen} onOpenChange={setSuccessOpen} />
    <section id="contact" className="overflow-x-hidden py-16 md:py-24 lg:py-28 bg-gradient-mesh">
      <div className="container min-w-0 px-4 sm:px-6">
        <SectionHeader
          eyebrow="Get Started"
          title="Contact Us"
          subtitle="Tell us what you need — we'll respond within 24 hours."
        />

        <div className="mx-auto grid w-full min-w-0 max-w-5xl grid-cols-1 gap-8 lg:grid-cols-5 [&>div]:min-w-0">
          <div className="lg:col-span-2 space-y-4">
            <Button variant="hero" size="lg" className="w-full" asChild>
              <a href="#contact-form"><Calendar /> Book Consultation</a>
            </Button>
            <Button variant="outline-brand" size="lg" className="w-full" asChild>
              <a href="#contact-form"><Send /> Request Demo</a>
            </Button>
            <Button variant="outline" size="lg" className="w-full" asChild>
              <a
                href={whatsAppHref(contact)}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackWhatsAppClick("contact-sidebar")}
              >
                <MessageCircle /> Talk to Expert
              </a>
            </Button>
            <Button variant="ghost" size="lg" className="w-full text-muted-foreground" asChild>
              <a href={telHref(contact)} onClick={() => trackCallClick("contact-sidebar")}>
                <Phone /> {contact.contactPhone}
              </a>
            </Button>
            <ul className="pt-4 space-y-2 text-sm text-muted-foreground">
              {["Free consultation", "Tailored demo", "No commitment"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  {t}
                </li>
              ))}
            </ul>
            <Button variant="outline" size="lg" className="w-full mt-2" asChild>
              <a href={mapsUrl} target="_blank" rel="noreferrer">
                <MapPin /> Google Business / Maps
              </a>
            </Button>
          </div>

          <motion.form
            id="contact-form"
            onSubmit={onSubmit}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className={cn(siteFormCardClass, "lg:col-span-3 space-y-4 p-4 sm:p-6 md:p-8")}
          >
                <div className={siteFormGridClass}>
                  <div className="space-y-1.5">
                    <Label htmlFor="name">Name *</Label>
                    <Input id="name" required value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Your name" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="mobile">Mobile *</Label>
                    <Input id="mobile" required value={form.mobile} onChange={(e) => update("mobile", e.target.value)} placeholder="+91 98xxx xxxxx" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email *</Label>
                  <Input id="email" type="email" required value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@company.com" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="company">Company</Label>
                  <Input id="company" value={form.company} onChange={(e) => update("company", e.target.value)} placeholder="Company name" />
                </div>
                <EnquiryServicesField selected={services} onChange={setServices} required />
                <div className="space-y-1.5">
                  <Label htmlFor="requirement">Requirement</Label>
                  <Textarea
                    id="requirement"
                    rows={4}
                    value={form.requirement}
                    onChange={(e) => update("requirement", e.target.value)}
                    placeholder="Tell us about your business needs…"
                  />
                </div>
                <Button type="submit" variant="hero" size="lg" disabled={loading} className={siteFormSubmitClass}>
                  {loading ? <Loader2 className="animate-spin" /> : <Send />}
                  {loading ? "Submitting…" : "Submit Enquiry"}
                </Button>
          </motion.form>
        </div>

        {showMapEmbed && (
          <div className="max-w-5xl mx-auto mt-10">
            <GoogleBusinessMapEmbed variant="contact" />
          </div>
        )}
      </div>
    </section>
    </>
  );
};

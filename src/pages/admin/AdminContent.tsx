import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { HERO, CASE_STUDIES, TESTIMONIALS } from "@/data/homeContent";
import { FAQ_ITEMS, META } from "@/data/seoContent";
import { notifyContactUpdated } from "@/lib/siteContact";

const CMS_KEY = "zv_cms_content";

type CmsContent = {
  heroHeadline: string;
  heroSubheadline: string;
  metaTitle: string;
  metaDescription: string;
  whatsappNumber: string;
  contactPhone: string;
  whatsappMessage: string;
  caseStudiesJson: string;
  testimonialsJson: string;
  faqsJson: string;
};

const defaults = (): CmsContent => ({
  heroHeadline: HERO.headline,
  heroSubheadline: HERO.subheadline,
  metaTitle: META.title,
  metaDescription: META.description,
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER?.trim() || "919999999999",
  contactPhone: import.meta.env.VITE_CONTACT_PHONE?.trim() || "+91 99999 99999",
  whatsappMessage: "Hi Zentroverse, I'd like to learn more about your business growth solutions.",
  caseStudiesJson: JSON.stringify(CASE_STUDIES, null, 2),
  testimonialsJson: JSON.stringify(TESTIMONIALS, null, 2),
  faqsJson: JSON.stringify(FAQ_ITEMS, null, 2),
});

export const loadCmsContent = (): CmsContent => {
  try {
    const raw = localStorage.getItem(CMS_KEY);
    if (!raw) return defaults();
    return { ...defaults(), ...JSON.parse(raw) };
  } catch {
    return defaults();
  }
};

const AdminContent = () => {
  const [cms, setCms] = useState<CmsContent>(defaults());

  useEffect(() => {
    setCms(loadCmsContent());
  }, []);

  const save = () => {
    try {
      JSON.parse(cms.caseStudiesJson);
      JSON.parse(cms.testimonialsJson);
      JSON.parse(cms.faqsJson);
      localStorage.setItem(CMS_KEY, JSON.stringify(cms));
      notifyContactUpdated();
      toast({ title: "Content saved", description: "Refresh the homepage to see hero/meta overrides where wired." });
    } catch {
      toast({ title: "Invalid JSON", description: "Check case studies, testimonials or FAQs JSON.", variant: "destructive" });
    }
  };

  const reset = () => {
    localStorage.removeItem(CMS_KEY);
    setCms(defaults());
    toast({ title: "Reset to defaults" });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold">Content CMS</h1>
        <p className="text-sm text-muted-foreground">Manage homepage hero, header contact buttons, meta tags, case studies, testimonials and FAQs (stored locally).</p>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-lg">Header — WhatsApp &amp; Contact Buttons</CardTitle></CardHeader>
        <CardContent className="grid gap-4 max-w-2xl">
          <p className="text-sm text-muted-foreground">
            These appear in the top-right navbar (WhatsApp opens chat, Contact calls the phone number).
          </p>
          <div className="space-y-1.5">
            <Label>WhatsApp Number (country code, no +)</Label>
            <Input
              placeholder="919999999999"
              value={cms.whatsappNumber}
              onChange={(e) => setCms((c) => ({ ...c, whatsappNumber: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Contact Phone (display format)</Label>
            <Input
              placeholder="+91 99999 99999"
              value={cms.contactPhone}
              onChange={(e) => setCms((c) => ({ ...c, contactPhone: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label>WhatsApp Default Message</Label>
            <Textarea
              rows={2}
              value={cms.whatsappMessage}
              onChange={(e) => setCms((c) => ({ ...c, whatsappMessage: e.target.value }))}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-lg">Homepage Hero & Meta</CardTitle></CardHeader>
        <CardContent className="grid gap-4 max-w-2xl">
          <div className="space-y-1.5">
            <Label>Hero Headline</Label>
            <Input value={cms.heroHeadline} onChange={(e) => setCms((c) => ({ ...c, heroHeadline: e.target.value }))} />
          </div>
          <div className="space-y-1.5">
            <Label>Hero Subheadline</Label>
            <Textarea rows={3} value={cms.heroSubheadline} onChange={(e) => setCms((c) => ({ ...c, heroSubheadline: e.target.value }))} />
          </div>
          <div className="space-y-1.5">
            <Label>Meta Title</Label>
            <Input value={cms.metaTitle} onChange={(e) => setCms((c) => ({ ...c, metaTitle: e.target.value }))} />
          </div>
          <div className="space-y-1.5">
            <Label>Meta Description</Label>
            <Textarea rows={2} value={cms.metaDescription} onChange={(e) => setCms((c) => ({ ...c, metaDescription: e.target.value }))} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-lg">Case Studies (JSON)</CardTitle></CardHeader>
        <CardContent>
          <Textarea rows={10} className="font-mono text-xs" value={cms.caseStudiesJson} onChange={(e) => setCms((c) => ({ ...c, caseStudiesJson: e.target.value }))} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-lg">Testimonials (JSON)</CardTitle></CardHeader>
        <CardContent>
          <Textarea rows={8} className="font-mono text-xs" value={cms.testimonialsJson} onChange={(e) => setCms((c) => ({ ...c, testimonialsJson: e.target.value }))} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-lg">FAQs (JSON)</CardTitle></CardHeader>
        <CardContent>
          <Textarea rows={8} className="font-mono text-xs" value={cms.faqsJson} onChange={(e) => setCms((c) => ({ ...c, faqsJson: e.target.value }))} />
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button onClick={save}>Save content</Button>
        <Button variant="outline" onClick={reset}>Reset defaults</Button>
      </div>
    </div>
  );
};

export default AdminContent;

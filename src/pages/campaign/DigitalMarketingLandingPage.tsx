import { Link } from "react-router-dom";
import { CheckCircle2, MessageCircle, Phone, Shield } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { SeoHead } from "@/components/seo/SeoHead";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/button";
import { SolutionLeadForm } from "@/components/forms/SolutionLeadForm";
import { TESTIMONIALS } from "@/data/homeContent";
import { resolvePageSeo } from "@/data/pageSeo";
import { CANONICAL_SITE_URL } from "@/config/site";
import { useSiteContact } from "@/hooks/useSiteContact";
import { telHref, whatsAppHref } from "@/lib/siteContact";
import { trackCallClick, trackWhatsAppClick } from "@/lib/leadConversion";
import { siteFormCardClass } from "@/lib/formControlStyles";
import { cn } from "@/lib/utils";

const SERVICES = [
  { title: "SEO Services", desc: "On-page, technical SEO and content strategy for long-term organic leads." },
  { title: "Social Media Marketing", desc: "Brand growth, reels, engagement and paid social amplification." },
  { title: "Website Development", desc: "Fast, mobile-first sites built for conversion and tracking." },
  { title: "Google Ads & Meta Ads", desc: "Performance campaigns with landing pages, pixels and lead routing." },
  { title: "Lead Generation", desc: "Funnels, forms, WhatsApp handoff and CRM-ready lead delivery." },
];

const DELIVERABLES = [
  "Channel strategy & monthly plan",
  "Campaign setup with UTM & conversion tracking",
  "Creative & landing page recommendations",
  "Weekly optimization & ROI reporting",
  "Integration with ZentroFLOW / WhatsApp where needed",
];

const LP_FAQS = [
  {
    question: "Which industries do you serve?",
    answer: "Automotive, retail, manufacturing, healthcare, education and MSMEs across India — with strong expertise in dealer and B2B lead generation.",
  },
  {
    question: "Do you manage both Google Ads and Meta Ads?",
    answer: "Yes. ZentroADS covers Google Search/Display, Meta and Instagram campaigns with unified reporting.",
  },
  {
    question: "How quickly can campaigns go live?",
    answer: "After a short discovery call, most accounts launch within 1–2 weeks including tracking and landing pages.",
  },
];

const seo = resolvePageSeo("/lp/digital-marketing", {
  title: "Digital Marketing Services | Zentroverse",
  description: "SEO, social, web, Google & Meta Ads and lead generation.",
  h1: "Digital Marketing That Drives Leads & Revenue",
});

export default function DigitalMarketingLandingPage() {
  const contact = useSiteContact();
  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: "Digital Marketing Services",
      description: seo.description,
      provider: { "@type": "Organization", name: "Zentroverse Global Private Limited", url: CANONICAL_SITE_URL },
      areaServed: "IN",
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: LP_FAQS.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    },
  ];

  return (
    <>
      <SeoHead title={seo.title} description={seo.description} path="/lp/digital-marketing" />
      <JsonLd data={schemas} />
      <main className="min-h-screen overflow-x-hidden bg-background">
        <Navbar />
        <section className="pt-24 pb-12 md:pt-28 hero-bg">
          <div className="container grid w-full min-w-0 max-w-5xl grid-cols-1 items-start gap-10 lg:grid-cols-2 [&>div]:min-w-0">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-widest text-primary mb-3">Digital Marketing</p>
              <h1 className="text-3xl md:text-4xl font-extrabold leading-tight mb-4">{seo.h1}</h1>
              <p className="text-muted-foreground text-lg mb-6">
                SEO, social media, high-converting websites, Google & Meta Ads and qualified lead generation — managed by a Patna-based team serving India.
              </p>
              <div className="flex flex-wrap gap-3 mb-6">
                <Button variant="hero" size="lg" asChild>
                  <a href="#lp-form">Get Free Proposal</a>
                </Button>
                <Button variant="outline-brand" size="lg" asChild>
                  <a
                    href={whatsAppHref(contact)}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackWhatsAppClick("lp-digital-marketing-hero")}
                  >
                    <MessageCircle className="h-4 w-4" /> WhatsApp
                  </a>
                </Button>
                <Button variant="outline" size="lg" asChild>
                  <a href={telHref(contact)} onClick={() => trackCallClick("lp-digital-marketing-hero")}>
                    <Phone className="h-4 w-4" /> Call
                  </a>
                </Button>
              </div>
              <p className="text-xs text-muted-foreground flex items-center gap-2">
                <Shield className="h-3.5 w-3.5" />
                <Link to="/privacy-policy" className="underline hover:text-primary">Privacy policy</Link> — we never share your details.
              </p>
            </div>
            <div id="lp-form" className={cn(siteFormCardClass, "p-4 sm:p-6")}>
              <h2 className="text-lg font-bold mb-1">Book a free consultation</h2>
              <p className="text-sm text-muted-foreground mb-4">Short form — we respond within 24 hours.</p>
              <SolutionLeadForm
                productInterest="Digital Marketing Services"
                source="lp-digital-marketing"
                compact
              />
            </div>
          </div>
        </section>

        <section className="py-14 bg-muted/30">
          <div className="container max-w-5xl">
            <h2 className="text-2xl font-extrabold mb-8">Services we deliver</h2>
            <ul className="grid sm:grid-cols-2 gap-4">
              {SERVICES.map((s) => (
                <li key={s.title} className="rounded-xl border bg-card p-5">
                  <h3 className="font-bold mb-1">{s.title}</h3>
                  <p className="text-sm text-muted-foreground">{s.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="py-14 container max-w-5xl">
          <h2 className="text-2xl font-extrabold mb-6">What you get</h2>
          <ul className="grid sm:grid-cols-2 gap-3">
            {DELIVERABLES.map((d) => (
              <li key={d} className="flex gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                {d}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button variant="hero" asChild>
              <Link to="/services/digital-marketing">Full service details</Link>
            </Button>
            <Button variant="outline-brand" asChild>
              <Link to="/digital-marketing-company-india">Why Zentroverse India</Link>
            </Button>
          </div>
        </section>

        <section className="py-14 bg-muted/30">
          <div className="container max-w-5xl">
            <h2 className="text-2xl font-extrabold mb-8">Client results</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {TESTIMONIALS.slice(0, 4).map((t) => (
                <blockquote key={t.name} className="rounded-xl border bg-card p-6 text-sm">
                  <p className="text-muted-foreground mb-3">&ldquo;{t.quote}&rdquo;</p>
                  <footer className="font-semibold">{t.name} — {t.designation}, {t.company}</footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>

        <section className="py-14 container max-w-3xl">
          <h2 className="text-2xl font-extrabold mb-6 text-center">FAQs</h2>
          <div className="space-y-4">
            {LP_FAQS.map((f) => (
              <div key={f.question} className="rounded-xl border p-4">
                <h3 className="font-bold text-sm mb-1">{f.question}</h3>
                <p className="text-sm text-muted-foreground">{f.answer}</p>
              </div>
            ))}
          </div>
        </section>

        <Footer />
        <WhatsAppButton />
      </main>
    </>
  );
}

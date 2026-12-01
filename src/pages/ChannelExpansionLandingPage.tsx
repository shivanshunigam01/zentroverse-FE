import { Link } from "react-router-dom";
import { Building2, Car, Package, ShoppingBag, Store, Users } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { SeoHead } from "@/components/seo/SeoHead";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/lib/schemaBuilders";
import { CANONICAL_SITE_URL } from "@/config/site";
import { PageHeroMedia } from "@/components/marketing/PageHeroMedia";
import { BajajEngagementCallout } from "@/components/services/BajajEngagementCallout";
import {
  CHANNEL_EXPANSION_CANONICAL,
  CHANNEL_EXPANSION_HERO_DESKTOP,
  CHANNEL_EXPANSION_DELIVERABLES,
  CHANNEL_EXPANSION_INTRO,
  CHANNEL_EXPANSION_PILLARS,
  CHANNEL_EXPANSION_PROCESS,
  CHANNEL_EXPANSION_RELATED_LINKS,
  CHANNEL_EXPANSION_SEO,
} from "@/data/channelExpansionContent";
import {
  ChannelExpansionBrandForm,
  ChannelExpansionPartnerForm,
} from "@/components/channel-expansion/ChannelExpansionLeadForms";

const PILLAR_ICONS = {
  users: Users,
  package: Package,
  store: Store,
  shop: ShoppingBag,
  car: Car,
} as const;

export default function ChannelExpansionLandingPage() {
  const path = CHANNEL_EXPANSION_CANONICAL;

  return (
    <>
      <SeoHead
        title={CHANNEL_EXPANSION_SEO.title}
        description={CHANNEL_EXPANSION_SEO.description}
        path={path}
        keywords={[
          "Channel Expansion",
          "Dealer Network Development",
          "Dealer Recruitment",
          "Distributor Recruitment",
          "Franchise Expansion",
          "Network Expansion Consultant",
        ]}
      />
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
            { name: "Channel Expansion", path },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: CHANNEL_EXPANSION_SEO.h1,
            description: CHANNEL_EXPANSION_SEO.description,
            provider: { "@type": "Organization", name: "Zentroverse Global Pvt. Ltd.", url: CANONICAL_SITE_URL },
            areaServed: "India",
            url: `${CANONICAL_SITE_URL}${path}`,
          },
        ]}
      />

      <main className="min-h-screen overflow-x-hidden bg-background">
        <Navbar />
        <PageHeroMedia
          image={CHANNEL_EXPANSION_HERO_DESKTOP}
          imageAlt="Channel expansion and dealer network development across India"
        >
          <p className="text-xs font-bold uppercase tracking-widest text-primary mb-3">Services</p>
          <h1 className="text-3xl md:text-5xl font-extrabold mb-4 max-w-4xl">{CHANNEL_EXPANSION_SEO.h1}</h1>
          <p className="text-lg text-primary font-semibold mb-3">{CHANNEL_EXPANSION_SEO.tagline}</p>
          <p className="text-muted-foreground max-w-3xl text-base md:text-lg leading-relaxed">{CHANNEL_EXPANSION_INTRO}</p>
          <div className="flex flex-wrap gap-3 mt-6">
            <a
              href="#brand-enquiry"
              className="inline-flex items-center rounded-xl bg-gradient-to-r from-primary to-brand-blue text-white font-bold px-5 py-3 text-sm hover:opacity-90"
            >
              Discuss Your Expansion Requirements →
            </a>
            <a
              href="#partner-register"
              className="inline-flex items-center rounded-xl border border-primary text-primary font-bold px-5 py-3 text-sm hover:bg-primary/5"
            >
              Register as Channel Partner
            </a>
          </div>
        </PageHeroMedia>

        <section className="py-14 md:py-20 container">
          <h2 className="text-2xl md:text-3xl font-extrabold mb-3">Channel expansion services</h2>
          <p className="text-muted-foreground max-w-3xl mb-10">
            Dedicated capabilities for brands scaling through dealers, distributors, franchisees and retailers — with automotive and EV depth where required.
          </p>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            {CHANNEL_EXPANSION_PILLARS.map((p) => {
              const Icon = PILLAR_ICONS[p.icon];
              return (
                <div key={p.id} className="rounded-2xl border border-border bg-card p-6 shadow-sm hover:shadow-md transition">
                  <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold mb-2">{p.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{p.summary}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="py-14 md:py-20 bg-muted/30 border-y border-border">
          <div className="container grid lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold mb-4">Our channel expansion process</h2>
              <ol className="space-y-4">
                {CHANNEL_EXPANSION_PROCESS.map((s) => (
                  <li key={s.step} className="flex gap-4">
                    <span className="text-xs font-black text-primary bg-primary/10 rounded-lg px-2 py-1 h-fit">{s.step}</span>
                    <div>
                      <div className="font-bold">{s.title}</div>
                      <p className="text-sm text-muted-foreground">{s.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold mb-4">Deliverables & service scope</h2>
              <ul className="space-y-2">
                {CHANNEL_EXPANSION_DELIVERABLES.map((d) => (
                  <li key={d} className="flex items-start gap-2 text-sm text-foreground/90">
                    <Building2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    {d}
                  </li>
                ))}
              </ul>
              <p className="text-xs text-muted-foreground mt-6 leading-relaxed">
                Final scope, timelines and fees are agreed in a signed statement of work. Automotive case studies and brand authorisation
                logos are published on this page only after management verification.
              </p>
            </div>
          </div>
        </section>

        <section id="bajaj-engagement" className="container py-10">
          <BajajEngagementCallout />
        </section>

        <section
          id="channel-expansion-forms"
          className="py-16 md:py-24 bg-gradient-to-b from-muted/25 via-background to-muted/20 border-y border-border/50"
        >
          <div className="container max-w-full px-4 sm:px-6">
            <div className="mx-auto mb-10 max-w-2xl text-center md:mb-12">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary mb-2">Get started</p>
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                Start your channel expansion journey
              </h2>
              <p className="text-sm md:text-base text-muted-foreground mt-3 leading-relaxed">
                Share your expansion goals as a brand, or register your interest as a prospective channel partner.
              </p>
            </div>
            <div className="mx-auto grid w-full min-w-0 max-w-6xl grid-cols-1 items-stretch gap-8 lg:grid-cols-2 lg:gap-10">
              <div id="brand-enquiry" className="min-w-0 w-full scroll-mt-28">
                <ChannelExpansionBrandForm />
              </div>
              <div id="partner-register" className="min-w-0 w-full scroll-mt-28">
                <ChannelExpansionPartnerForm />
              </div>
            </div>
          </div>
        </section>

        <section className="pb-16 container">
          <h2 className="text-lg font-bold mb-4">Related resources</h2>
          <div className="flex flex-wrap gap-3">
            {CHANNEL_EXPANSION_RELATED_LINKS.map((l) => (
              <Link
                key={l.href}
                to={l.href}
                className="text-sm font-semibold text-primary hover:underline px-3 py-2 rounded-lg bg-primary/5"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </section>

        <Footer />
        <WhatsAppButton />
      </main>
    </>
  );
}
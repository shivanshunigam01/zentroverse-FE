import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { SeoHead } from "@/components/seo/SeoHead";
import { SectionHeader } from "@/components/home/SectionHeader";
import { FaqSection } from "@/components/home/FaqSection";
import { FinalCTA } from "@/components/home/FinalCTA";
import { ContactLeadCapture } from "@/components/home/ContactLeadCapture";
import { PricingGrid } from "@/components/pricing/PricingGrid";
import { usePricingPlans } from "@/hooks/usePricingPlans";
import type { BillingCycle } from "@/data/pricingPlans";
import { UNSPLASH } from "@/data/unsplashImages";
import { MotionHeroIntro, PageHeroMedia } from "@/components/marketing/PageHeroMedia";

const PricingPage = () => {
  const { plans, trial } = usePricingPlans();
  const [cycle, setCycle] = useState<BillingCycle>("monthly");

  return (
    <>
      <SeoHead
        title="Pricing | Zentroverse — Basic & Pro plans, monthly or yearly"
        description="Choose Basic Monthly, Basic Yearly, Pro Monthly or Pro Yearly. Included features and additional add-ons are listed clearly. Start a free trial."
        path="/pricing"
      />
      <main className="min-h-screen bg-background">
        <Navbar />

        <PageHeroMedia image={UNSPLASH.whatsappMobile} imageAlt="WhatsApp marketing on mobile in India">
          <MotionHeroIntro>
            <div className="max-w-4xl text-center mx-auto">
              <p className="text-xs font-bold uppercase tracking-widest text-primary mb-3">Pricing</p>
              <h1 className="text-3xl md:text-5xl font-extrabold leading-tight mb-4">
                Simple plans for <span className="gradient-brand-text">WhatsApp growth</span>
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto mb-3">
                Basic and Pro, billed monthly or yearly. Features that come with the plan are marked Included.
                Extras are marked Additional add-on.
              </p>
              <p className="text-sm text-muted-foreground max-w-xl mx-auto">
                Transparent pricing for Indian businesses — start with a free trial, then scale broadcasts, Meta ads
                leads and chatbot flows as your audience grows.
              </p>
            </div>
          </MotionHeroIntro>
        </PageHeroMedia>

        <section className="py-16 md:py-20">
          <div className="container">
            <SectionHeader
              eyebrow="Plans"
              title="Basic & Pro — Monthly or Yearly"
              subtitle="Switch billing to compare. Start a free trial, then upgrade when you are ready."
            />
            <PricingGrid plans={plans} trial={trial} cycle={cycle} onCycleChange={setCycle} />
          </div>
        </section>

        <FaqSection />
        <FinalCTA />
        <ContactLeadCapture />
        <Footer />
        <WhatsAppButton />
      </main>
    </>
  );
};

export default PricingPage;

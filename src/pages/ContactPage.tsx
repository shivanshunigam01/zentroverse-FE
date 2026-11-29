import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { SeoHead } from "@/components/seo/SeoHead";
import { ContactLeadCapture } from "@/components/home/ContactLeadCapture";
import { UNSPLASH } from "@/data/unsplashImages";
import { MotionHeroIntro, PageHeroMedia } from "@/components/marketing/PageHeroMedia";

const ContactPage = () => (
  <>
    <SeoHead
      title="Contact Us | Zentroverse Global — Book Consultation & Request Demo"
      description="Book a free consultation, request a demo or get a free business audit. Contact Zentroverse for AI-powered business growth, CRM, ERP and digital transformation."
      path="/contact"
    />
    <main className="min-h-screen bg-background">
      <Navbar />
      <PageHeroMedia image={UNSPLASH.smallBusiness} imageAlt="Indian small business team">
        <MotionHeroIntro>
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-primary mb-3">Get in touch</p>
            <h1 className="text-3xl md:text-4xl font-extrabold mb-3">Book a free consultation</h1>
            <p className="text-muted-foreground leading-relaxed">
              Tell us about your goals — dealership digitization, WhatsApp automation, CRM rollout, dealer network
              expansion or digital marketing. Our Patna team responds within one business day.
            </p>
          </div>
        </MotionHeroIntro>
      </PageHeroMedia>
      <div className="-mt-6 relative z-10">
        <ContactLeadCapture showMapEmbed />
      </div>
      <Footer />
      <WhatsAppButton />
    </main>
  </>
);

export default ContactPage;

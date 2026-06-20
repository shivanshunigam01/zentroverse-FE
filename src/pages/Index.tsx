import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { HomepageSchema } from "@/components/seo/HomepageSchema";
import { HeroBanner } from "@/components/home/HeroBanner";
import { WhoWeAre } from "@/components/home/WhoWeAre";
import { SeoTopicClusters } from "@/components/home/SeoTopicClusters";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { OurImpact } from "@/components/home/OurImpact";
import { SolutionEcosystem } from "@/components/home/SolutionEcosystem";
import { IndustriesWeServe } from "@/components/home/IndustriesWeServe";
import { BusinessConsultancy } from "@/components/home/BusinessConsultancy";
import { NetworkExpansion } from "@/components/home/NetworkExpansion";
import { OurWork } from "@/components/home/OurWork";
import { ClientSuccessStories } from "@/components/home/ClientSuccessStories";
import { Gallery } from "@/components/home/Gallery";
import { OurProcess } from "@/components/home/OurProcess";
import { BlogsInsights } from "@/components/home/BlogsInsights";
import { ClientLogos } from "@/components/home/ClientLogos";
import { LocalSeoStrip } from "@/components/home/LocalSeoStrip";
import { FaqSection } from "@/components/home/FaqSection";
import { ContactLeadCapture } from "@/components/home/ContactLeadCapture";

const Index = () => {
  return (
    <>
      <HomepageSchema />
      <main className="min-h-screen bg-background">
        <Navbar />
        <HeroBanner />
        <WhoWeAre />
        <SeoTopicClusters />
        <WhyChooseUs />
        <OurImpact />
        <SolutionEcosystem />
        <IndustriesWeServe />
        <BusinessConsultancy />
        <NetworkExpansion />
        <OurWork />
        <ClientSuccessStories />
        <Gallery />
        <OurProcess />
        <BlogsInsights />
        <ClientLogos />
        <LocalSeoStrip />
        <FaqSection />
        <ContactLeadCapture />
        <Footer />
        <WhatsAppButton />
      </main>
    </>
  );
};

export default Index;

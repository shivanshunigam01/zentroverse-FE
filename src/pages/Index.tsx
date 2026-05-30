import { Navbar } from "@/components/Navbar";
import { EcosystemHero } from "@/components/zentro/EcosystemHero";
import { EcosystemOrbit } from "@/components/zentro/EcosystemOrbit";
import { ProblemsWeSolve } from "@/components/zentro/ProblemsWeSolve";
import { ProductShowcase } from "@/components/zentro/ProductShowcase";
import { EcosystemFlow } from "@/components/zentro/EcosystemFlow";
import { Industries } from "@/components/zentro/Industries";
import { WhyZentroverse } from "@/components/zentro/WhyZentroverse";
import { ClientJourney } from "@/components/zentro/ClientJourney";
import { SuccessStories } from "@/components/zentro/SuccessStories";
import { ContactCTA } from "@/components/zentro/ContactCTA";
import { EnquiryForm } from "@/components/zentro/EnquiryForm";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";

const Index = () => {
  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <EcosystemHero />
      <EcosystemOrbit />
      <ProblemsWeSolve />
      <ProductShowcase />
      <EcosystemFlow />
      <Industries />
      <WhyZentroverse />
      <ClientJourney />
      <SuccessStories />
      <ContactCTA />
      <EnquiryForm />
      <Footer />
      <WhatsAppButton />
    </main>
  );
};

export default Index;

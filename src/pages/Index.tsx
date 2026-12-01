import { SeoHead } from "@/components/seo/SeoHead";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { HomepageSchema } from "@/components/seo/HomepageSchema";
import { CinematicVideoHero } from "@/components/home/CinematicVideoHero";
import { HomeCinematicProvider } from "@/contexts/HomeCinematicContext";
import { BusinessOutcomeCards } from "@/components/home/BusinessOutcomeCards";
import { CredibilityStrip } from "@/components/home/CredibilityStrip";
import { BajajServiceProviderSection } from "@/components/home/BajajServiceProviderSection";
import { ChannelExpansionHomeSection } from "@/components/home/ChannelExpansionHomeSection";
import { RecognitionsSection } from "@/components/home/RecognitionsSection";
import { SolutionEcosystem } from "@/components/home/SolutionEcosystem";
import { ClientSuccessStories } from "@/components/home/ClientSuccessStories";
import { Gallery } from "@/components/home/Gallery";
import { useHeroSeoSection } from "@/hooks/useCmsSections";
import { resolvePageSeo } from "@/data/pageSeo";

const Index = () => {
  const { meta } = useHeroSeoSection();
  const seo = resolvePageSeo("/", { title: meta.title, description: meta.description });

  return (
    <>
      <SeoHead title={seo.title} description={seo.description} path="/" keywords={[]} />
      <HomepageSchema />
      <HomeCinematicProvider>
      <main className="min-h-screen overflow-x-hidden bg-background">
        <Navbar />
        <CinematicVideoHero />
        <CredibilityStrip />
        <BajajServiceProviderSection />
        <RecognitionsSection />
        <ChannelExpansionHomeSection />
        <BusinessOutcomeCards />
        <SolutionEcosystem />
        <Gallery />
        <ClientSuccessStories />
        <Footer />
        <WhatsAppButton hideUntilPastCinematic />
      </main>
      </HomeCinematicProvider>
    </>
  );
};

export default Index;
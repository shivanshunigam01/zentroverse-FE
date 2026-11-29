import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { SeoHead } from "@/components/seo/SeoHead";
import { WorkCard } from "@/components/works/WorkCard";
import { useWorksSection } from "@/hooks/useCmsSections";
import { DEFAULT_WORKS, resolvePublicWorks } from "@/data/defaultWorks";
import { UNSPLASH } from "@/data/unsplashImages";
import { PageHeroMedia, MotionHeroIntro } from "@/components/marketing/PageHeroMedia";

const WorksPage = () => {
  const { items: works, loading } = useWorksSection();
  const displayWorks = resolvePublicWorks(works);

  return (
    <>
      <SeoHead
        title="Featured Projects | Zentroverse — Our Work"
        description="Production-grade applications built across Automotive, Healthcare, Finance, and Enterprise SaaS using modern full-stack technologies."
        path="/works"
      />
      <main className="min-h-screen bg-background">
        <Navbar />
        <PageHeroMedia image={UNSPLASH.digitalGrowth} imageAlt="Development team building digital products in India">
          <MotionHeroIntro>
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl lg:text-5xl font-extrabold mb-6">
                <span className="gradient-text">Featured Projects</span>
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Production-grade applications built across automotive, healthcare, finance and enterprise SaaS —
                including dealership platforms, EV brands and business growth systems deployed in India.
              </p>
            </div>
          </MotionHeroIntro>
        </PageHeroMedia>

        <div className="pb-20">
          <div className="container mx-auto px-4">
            {loading ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-[520px] rounded-2xl bg-muted animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto -mt-8 relative z-10">
                {displayWorks.map((work, idx) => (
                  <WorkCard key={work.id} work={work} index={idx} />
                ))}
              </div>
            )}
          </div>
        </div>
        <Footer />
        <WhatsAppButton />
      </main>
    </>
  );
};

export default WorksPage;

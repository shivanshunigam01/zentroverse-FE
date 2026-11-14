import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, HelpCircle } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { SeoHead } from "@/components/seo/SeoHead";
import { Button } from "@/components/ui/button";
import { INDUSTRIES_PAGE } from "@/data/industriesContent";
import { UNSPLASH } from "@/data/unsplashImages";
import { MotionHeroIntro, PageHeroMedia } from "@/components/marketing/PageHeroMedia";

const IndustriesPage = () => (
  <>
    <SeoHead
      title="Industries We Serve | Zentroverse Global"
      description="Industry-specific business growth solutions for automotive, EV, manufacturing, retail, healthcare, education, MSME, franchise and distribution businesses."
      path="/industries"
    />
    <main className="min-h-screen bg-background">
      <Navbar />

      <PageHeroMedia image={UNSPLASH.indiaMarket} imageAlt="Indian marketplace and business district">
        <MotionHeroIntro>
          <div className="text-center max-w-3xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-widest text-primary mb-3">Sectors</p>
            <h1 className="text-3xl md:text-5xl font-extrabold mb-4">Industries We Serve</h1>
            <p className="text-lg text-muted-foreground">
              Tailored growth, automation and network expansion solutions for every sector we work with — from
              automotive dealerships in Patna to pan-India MSME digitization.
            </p>
          </div>
        </MotionHeroIntro>
      </PageHeroMedia>

      <section className="py-16 md:py-20">
        <div className="container max-w-6xl space-y-12 md:space-y-14">
          {INDUSTRIES_PAGE.map((industry, i) => (
            <motion.article
              key={industry.id}
              id={industry.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
              className="scroll-mt-28 rounded-2xl border border-border bg-card overflow-hidden shadow-card"
            >
              {industry.image ? (
                <div className="relative aspect-[21/9] md:aspect-[3/1] w-full overflow-hidden bg-muted">
                  <img
                    src={industry.image}
                    alt={`${industry.name} solutions in India`}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card from-40% via-card/70 via-70% to-card/15" />
                  <div className="absolute bottom-0 left-0 right-0 px-6 py-5 bg-gradient-to-t from-card to-transparent">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl" aria-hidden>
                        {industry.icon}
                      </span>
                      <h2 className="text-2xl md:text-3xl font-extrabold text-foreground">
                        {industry.name}
                      </h2>
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="p-6 md:p-8">
                {!industry.image && (
                  <div className="flex items-start gap-4 mb-4">
                    <span className="text-4xl" aria-hidden>
                      {industry.icon}
                    </span>
                    <h2 className="text-2xl font-extrabold">{industry.name}</h2>
                  </div>
                )}

                <p className="text-muted-foreground leading-relaxed mb-6">{industry.description}</p>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-destructive mb-3">
                      <HelpCircle className="h-4 w-4" /> Problems We Solve
                    </h3>
                    <ul className="space-y-2">
                      {industry.problems.map((p) => (
                        <li key={p} className="text-sm text-muted-foreground flex gap-2">
                          <span className="text-destructive mt-1">•</span> {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-primary mb-3">
                      <CheckCircle2 className="h-4 w-4" /> Relevant Solutions
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {industry.solutions.map((s) => (
                        <span
                          key={s}
                          className="text-xs font-semibold px-3 py-1.5 rounded-full bg-primary/10 text-primary"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <Button variant="hero" className="mt-6" asChild>
                  <Link to="/#contact">
                    {industry.cta} <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </main>
  </>
);

export default IndustriesPage;
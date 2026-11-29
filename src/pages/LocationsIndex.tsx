import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, MapPin } from "lucide-react";
import { LOCATION_GEO_PAGES } from "@/data/geoContent";
import { LOCATION_UNSPLASH, UNSPLASH } from "@/data/unsplashImages";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { SeoHead } from "@/components/seo/SeoHead";
import { MotionHeroIntro, PageHeroMedia } from "@/components/marketing/PageHeroMedia";
import { Button } from "@/components/ui/button";

export default function LocationsIndex() {
  return (
    <>
      <SeoHead
        title="Locations | Zentroverse — Bihar, Jharkhand & Pan-India"
        description="Zentroverse serves Bihar, Jharkhand and pan-India with digital marketing, CRM, ERP, WhatsApp API and business consulting from Patna headquarters."
        path="/locations"
      />
      <main className="min-h-screen bg-background">
        <Navbar />

        <PageHeroMedia image={UNSPLASH.biharLandscape} imageAlt="Bihar landscape — Zentroverse service region">
          <MotionHeroIntro>
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-widest text-primary mb-3">Service areas</p>
              <h1 className="text-3xl md:text-5xl font-extrabold mb-4">Locations We Serve</h1>
              <p className="text-lg text-muted-foreground mb-6">
                Headquartered in Patna, Bihar — delivering digital marketing, CRM, ERP, WhatsApp automation and
                dealer network programs across Bihar, Jharkhand and all of India with on-ground and remote delivery teams.
              </p>
              <Button variant="hero" asChild>
                <Link to="/locations/patna">
                  Visit Patna headquarters page <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </MotionHeroIntro>
        </PageHeroMedia>

        <section className="py-16 md:py-20 container">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {LOCATION_GEO_PAGES.map((loc, i) => {
              const image = LOCATION_UNSPLASH[loc.slug] ?? UNSPLASH.indiaSkyline;
              return (
                <motion.div
                  key={loc.slug}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                >
                  <Link
                    to={`/locations/${loc.slug}`}
                    className="group block h-full rounded-2xl border border-border bg-card overflow-hidden shadow-card hover:shadow-elegant hover:-translate-y-1 transition-all"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <img
                        src={image}
                        alt={`${loc.title} — Zentroverse services`}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-card/90 via-transparent to-transparent" />
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-background/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary">
                        <MapPin className="h-3 w-3" />
                        {loc.tagline}
                      </span>
                    </div>
                    <div className="p-6">
                      <h2 className="text-xl font-extrabold mb-2 group-hover:text-primary transition-colors">
                        {loc.title}
                      </h2>
                      <p className="text-sm text-muted-foreground line-clamp-3 mb-3">{loc.whatIsIt}</p>
                      <span className="inline-flex items-center gap-1 text-sm font-bold text-primary">
                        Explore services <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>

        <Footer />
        <WhatsAppButton />
      </main>
    </>
  );
}
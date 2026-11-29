import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { PRODUCT_GEO_PAGES } from "@/data/geoContent";
import { PRODUCT_UNSPLASH, UNSPLASH } from "@/data/unsplashImages";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { SeoHead } from "@/components/seo/SeoHead";
import { BRAND_TAGLINE } from "@/data/seoContent";
import { MotionHeroIntro, PageHeroMedia } from "@/components/marketing/PageHeroMedia";

export default function ProductsIndex() {
  return (
    <>
      <SeoHead
        title="Products | Zentroverse Ecosystem — ZentroADS, ZentroBOT, ZentroFLOW & More"
        description={`Nine integrated Zentroverse products for digital marketing, CRM, ERP, WhatsApp API, lead management and more. ${BRAND_TAGLINE}`}
        path="/products"
      />
      <main className="min-h-screen bg-background">
        <Navbar />

        <PageHeroMedia image={UNSPLASH.teamWorkshop} imageAlt="Indian team collaborating on business software">
          <MotionHeroIntro>
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-widest text-primary mb-3">Product ecosystem</p>
              <h1 className="text-3xl md:text-5xl font-extrabold mb-4">Our Solution Ecosystem</h1>
              <p className="text-lg text-muted-foreground">{BRAND_TAGLINE}</p>
              <p className="text-sm text-muted-foreground mt-4 leading-relaxed">
                Nine integrated platforms — from performance marketing and WhatsApp automation to ERP, field tracking
                and analytics — designed for dealerships, manufacturers and MSMEs scaling across India.
              </p>
            </div>
          </MotionHeroIntro>
        </PageHeroMedia>

        <section className="py-16 md:py-20 container">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {PRODUCT_GEO_PAGES.map((p, i) => {
              const image = PRODUCT_UNSPLASH[p.slug] ?? UNSPLASH.digitalGrowth;
              return (
                <motion.div
                  key={p.slug}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.04 }}
                >
                  <Link
                    to={`/products/${p.slug}`}
                    className="group flex h-full flex-col rounded-2xl border border-border bg-card overflow-hidden shadow-card hover:shadow-elegant hover:-translate-y-1 transition-all"
                  >
                    <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                      <img
                        src={image}
                        alt={`${p.title} — ${p.tagline}`}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      <div className="text-xs font-bold text-primary uppercase tracking-widest mb-2">{p.tagline}</div>
                      <h2 className="text-xl font-extrabold mb-2 group-hover:text-primary transition-colors">
                        {p.title}
                      </h2>
                      <p className="text-sm text-muted-foreground line-clamp-3 flex-1">{p.whatIsIt}</p>
                      <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary">
                        View product <ArrowRight className="h-4 w-4" />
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
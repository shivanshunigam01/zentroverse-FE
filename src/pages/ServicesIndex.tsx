import { Link } from "react-router-dom";
import { SERVICE_GEO_PAGES } from "@/data/geoContent";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { SeoHead } from "@/components/seo/SeoHead";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/lib/schemaBuilders";
import { BRAND_TAGLINE } from "@/data/seoContent";

export default function ServicesIndex() {
  return (
    <>
      <SeoHead
        title="Services | Zentroverse Global — Digital Marketing, CRM, ERP & Consulting"
        description={`Explore Zentroverse services: digital marketing, business automation, lead management, WhatsApp API, consultancy and network expansion. ${BRAND_TAGLINE}`}
        path="/services"
      />
      <JsonLd data={breadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
      ])} />

      <main className="min-h-screen bg-background">
        <Navbar />
        <section className="pt-24 pb-16 container">
          <h1 className="text-3xl md:text-5xl font-extrabold mb-4">Our Services</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mb-10">{BRAND_TAGLINE}</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {SERVICE_GEO_PAGES.map((s) => (
              <Link
                key={s.slug}
                to={`/services/${s.slug}`}
                className="rounded-2xl border border-border bg-card p-6 shadow-card hover:shadow-elegant hover:-translate-y-1 transition-all"
              >
                <div className="text-xs font-bold text-primary uppercase tracking-widest mb-2">{s.tagline}</div>
                <h2 className="text-xl font-extrabold mb-2">{s.title}</h2>
                <p className="text-sm text-muted-foreground line-clamp-3">{s.whatIsIt}</p>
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

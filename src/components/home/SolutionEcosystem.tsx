import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Handshake, MessageCircle, Sparkles, Send } from "lucide-react";
import { SOLUTION_BRANDS } from "@/data/homeContent";
import { ZENTRO_PRODUCTS } from "@/data/zentroProducts";
import { SectionHeader } from "./SectionHeader";
import logo from "@/assets/zentroverse-logo.jpg";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const BRIEF_BY_KEY = Object.fromEntries(
  ZENTRO_PRODUCTS.map((p) => [p.key, p.description || p.tagline]),
) as Record<string, string>;

const SERVICE_LINKS = [
  {
    label: "Business Consultancy",
    desc: "Strategic growth advisory",
    href: "/services/business-consultancy",
    Icon: Handshake,
    tone: "text-brand-purple bg-brand-purple/10 ring-brand-purple/30",
  },
  {
    label: "Network Expansion",
    desc: "Dealer & franchise growth",
    href: "/services/network-expansion",
    Icon: Sparkles,
    tone: "text-primary bg-primary/10 ring-primary/30",
  },
] as const;

function enquiryHref(productName: string) {
  const clean = productName.replace(/™️|™/g, "").trim();
  return `/contact?interest=${encodeURIComponent(clean)}#contact-form`;
}

const rowMotion = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.04 * i, duration: 0.35, ease: [0.22, 1, 0.36, 1] },
  }),
};

export const SolutionEcosystem = () => {
  return (
    <section id="solutions" className="relative py-16 md:py-24 lg:py-28 overflow-x-hidden">
      <div className="pointer-events-none absolute inset-0 bg-gradient-mesh opacity-90" aria-hidden />
      <div
        className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-primary/15 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-brand-purple/10 blur-3xl"
        aria-hidden
      />

      <div className="container relative min-w-0">
        <SectionHeader
          eyebrow="Our Ecosystem"
          title="Our Solutions Ecosystem"
          subtitle="Nine integrated products — one connected growth stack. Explore each solution, read what it does, and send an enquiry in one click."
        />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mb-8 flex max-w-md flex-col items-center rounded-2xl border border-primary/20 bg-background/80 px-6 py-5 text-center shadow-soft backdrop-blur-md"
        >
          <div className="absolute inset-x-0 top-0 h-1 rounded-t-2xl bg-gradient-to-r from-brand-purple via-primary to-brand-blue" />
          <img
            src={logo}
            alt="Zentroverse"
            className="mb-2 h-12 w-12 rounded-xl object-cover ring-1 ring-border/70"
          />
          <div className="brand-wordmark text-[0.68rem] tracking-[0.16em] text-foreground">Zentroverse</div>
          <p className="mt-1 text-sm font-medium text-primary">One connected growth stack</p>
        </motion.div>

        {/* Desktop / tablet table */}
        <div className="hidden md:block min-w-0 overflow-hidden rounded-2xl border border-border/80 bg-card/90 shadow-elegant backdrop-blur-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border/80 bg-muted/40">
                  <th className="px-4 py-3.5 text-xs font-bold uppercase tracking-wider text-muted-foreground lg:px-6">
                    Product
                  </th>
                  <th className="px-4 py-3.5 text-xs font-bold uppercase tracking-wider text-muted-foreground lg:px-6">
                    What it does
                  </th>
                  <th className="hidden px-4 py-3.5 text-xs font-bold uppercase tracking-wider text-muted-foreground lg:table-cell lg:px-6">
                    Capabilities
                  </th>
                  <th className="px-4 py-3.5 text-xs font-bold uppercase tracking-wider text-muted-foreground text-right lg:px-6">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {SOLUTION_BRANDS.map((brand, i) => {
                  const Icon = brand.icon;
                  const brief = BRIEF_BY_KEY[brand.key] ?? brand.tagline;
                  return (
                    <motion.tr
                      key={brand.key}
                      custom={i}
                      variants={rowMotion}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true, margin: "-40px" }}
                      className="group border-b border-border/50 last:border-0 transition-colors hover:bg-gradient-to-r hover:from-primary/[0.06] hover:via-transparent hover:to-brand-purple/[0.04]"
                    >
                      <td className="px-4 py-4 align-top lg:px-6">
                        <div className="flex items-start gap-3">
                          <span
                            className={cn(
                              "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 shadow-soft transition-transform duration-300 group-hover:scale-105",
                              brand.bg,
                              brand.ring,
                            )}
                          >
                            <Icon className={cn("h-5 w-5", brand.color)} />
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-extrabold leading-tight text-foreground lg:text-base">
                              {brand.name}
                            </div>
                            <div className="mt-0.5 text-xs font-semibold text-primary">{brand.tagline}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 align-top text-sm leading-relaxed text-muted-foreground lg:px-6">
                        {brief}
                      </td>
                      <td className="hidden px-4 py-4 align-top lg:table-cell lg:px-6">
                        <ul className="flex flex-wrap gap-1.5">
                          {brand.features.slice(0, 4).map((f) => (
                            <li
                              key={f}
                              className="rounded-full border border-border/70 bg-background/80 px-2.5 py-0.5 text-[11px] font-medium text-foreground/85"
                            >
                              {f}
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className="px-4 py-4 align-top text-right lg:px-6">
                        <div className="flex flex-col items-stretch gap-2 sm:items-end">
                          <Button variant="hero" size="sm" className="h-9 whitespace-nowrap shadow-brand" asChild>
                            <Link to={enquiryHref(brand.name)}>
                              <Send className="h-3.5 w-3.5" />
                              Enquire
                            </Link>
                          </Button>
                          <Link
                            to={`/products/${brand.key}`}
                            className={cn(
                              "inline-flex items-center justify-end gap-1 text-xs font-bold transition-all hover:gap-1.5",
                              brand.color,
                            )}
                          >
                            Explore <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile cards */}
        <motion.ul
          className="md:hidden space-y-3"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {SOLUTION_BRANDS.map((brand, i) => {
            const Icon = brand.icon;
            const brief = BRIEF_BY_KEY[brand.key] ?? brand.tagline;
            return (
              <motion.li
                key={brand.key}
                custom={i}
                variants={rowMotion}
                className="min-w-0 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-card"
              >
                <div className={cn("h-1.5 w-full", brand.bg)} />
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    <span
                      className={cn(
                        "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1",
                        brand.bg,
                        brand.ring,
                      )}
                    >
                      <Icon className={cn("h-5 w-5", brand.color)} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-extrabold leading-tight">{brand.name}</h3>
                      <p className="text-xs font-semibold text-primary">{brand.tagline}</p>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{brief}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {brand.features.slice(0, 3).map((f) => (
                          <span
                            key={f}
                            className="rounded-full border border-border/70 bg-muted/40 px-2 py-0.5 text-[10px] font-medium"
                          >
                            {f}
                          </span>
                        ))}
                      </div>
                      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                        <Button variant="hero" size="sm" className="w-full sm:flex-1" asChild>
                          <Link to={enquiryHref(brand.name)}>
                            <MessageCircle className="h-4 w-4" />
                            Enquire now
                          </Link>
                        </Button>
                        <Button variant="outline" size="sm" className="w-full sm:flex-1" asChild>
                          <Link to={`/products/${brand.key}`}>
                            Explore <ArrowRight className="h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.li>
            );
          })}
        </motion.ul>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mt-10 grid max-w-3xl gap-3 sm:grid-cols-2"
        >
          {SERVICE_LINKS.map(({ label, desc, href, Icon, tone }) => (
            <Link
              key={href}
              to={href}
              className="group flex items-center gap-3 rounded-2xl border border-border bg-card/90 px-4 py-3.5 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-elegant"
            >
              <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1", tone)}>
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-extrabold">{label}</span>
                <span className="block text-xs text-muted-foreground">{desc}</span>
              </span>
              <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:text-primary" />
            </Link>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
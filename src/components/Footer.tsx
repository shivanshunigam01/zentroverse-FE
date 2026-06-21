import { Link } from "react-router-dom";
import { Linkedin, Instagram, Twitter, Facebook, Youtube } from "lucide-react";
import logo from "@/assets/zentroverse-logo.jpg";
import { BRAND_TAGLINE } from "@/data/seoContent";

const quickLinks = [
  { label: "About Us", href: "/about" },
  { label: "Solutions", href: "/products" },
  { label: "Industries", href: "/industries" },
  { label: "Our Work", href: "/#portfolio" },
  { label: "Growth Hub", href: "/growth-hub" },
  { label: "Resources", href: "/resources" },
  { label: "Gallery", href: "/#gallery" },
  { label: "Contact Us", href: "/#contact" },
];

const products = [
  "ZentroADS™️",
  "ZentroOS™️",
  "ZentroBOT™️",
  "ZentroDIAL™️",
  "ZentroFLOW™️",
  "ZentroSIGHT™️",
  "ZentroTRACK™️",
  "ZentroDEAL™️",
  "ZentroSURE™️",
];

export const Footer = () => {
  return (
    <footer className="bg-secondary text-secondary-foreground pt-16 pb-8">
      <div className="container">
        <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-10 mb-12">
          <div className="sm:col-span-2 lg:col-span-4">
            <div className="flex items-center gap-2.5 mb-5">
              <img src={logo} alt="Zentroverse" className="h-10 w-10 rounded-lg" />
              <span className="font-extrabold text-xl">Zentroverse</span>
            </div>
            <p className="text-sm text-secondary-foreground/70 leading-relaxed mb-5 max-w-sm">
              {BRAND_TAGLINE}
            </p>
            <div className="text-sm text-secondary-foreground/70 leading-relaxed">
              <div className="font-semibold text-secondary-foreground mb-1">Zentroverse Global Pvt. Ltd.</div>
              405, B-Block, Shyam Yash Enclave,<br />
              Sheikhpura, Phulwari,<br />
              Patna, Bihar 800014, India
            </div>
            <div className="flex gap-2 mt-5">
              {[Linkedin, Instagram, Twitter, Facebook, Youtube].map((Icon, i) => (
                <a key={i} href="#" className="h-9 w-9 rounded-lg bg-white/10 hover:bg-primary hover:text-primary-foreground flex items-center justify-center transition-colors" aria-label="social">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="font-semibold mb-4 text-sm uppercase tracking-wider">Quick Links</div>
            <ul className="space-y-2.5">
              {quickLinks.map((l) => (
                <li key={l.label}>
                  <Link to={l.href} className="text-sm text-secondary-foreground/70 hover:text-primary transition-colors">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <div className="font-semibold mb-4 text-sm uppercase tracking-wider">Products</div>
            <ul className="space-y-2.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-x-4">
              {products.map((p) => {
                const slugMap: Record<string, string> = {
                  "ZentroADS™️": "zentroads", "ZentroOS™️": "zentroos", "ZentroBOT™️": "zentrobot",
                  "ZentroDIAL™️": "zentrodial", "ZentroFLOW™️": "zentroflow", "ZentroSIGHT™️": "zentrosight",
                  "ZentroTRACK™️": "zentrotrack", "ZentroDEAL™️": "zentrodeal", "ZentroSURE™️": "zentrosure",
                };
                return (
                <li key={p}>
                  <a href={`/products/${slugMap[p] ?? ""}`} className="text-sm text-secondary-foreground/70 hover:text-primary transition-colors">{p}</a>
                </li>
              );})}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <div className="font-semibold mb-4 text-sm uppercase tracking-wider">Contact</div>
            <ul className="space-y-2.5 text-sm text-secondary-foreground/70">
              <li className="font-medium text-secondary-foreground">Zentroverse Global Pvt. Ltd.</li>
              <li>GSTIN: 10AACCZ7470L1Z3</li>
              <li>
                <a href="mailto:digital@zentroverse.com" className="hover:text-primary transition-colors">
                  digital@zentroverse.com
                </a>
              </li>
              <li>
                <a href="https://zentroverse.com" className="hover:text-primary transition-colors">
                  zentroverse.com
                </a>
              </li>
              <li>
                <a href="tel:+919999999999" className="hover:text-primary transition-colors">
                  +91 99999 99999
                </a>
              </li>
              <li>Mon–Sat, 10am–7pm IST</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row gap-3 justify-between items-center text-xs text-secondary-foreground/60">
          <div>© {new Date().getFullYear()} Zentroverse Global Private Limited. All rights reserved.</div>
          <div className="flex gap-5">
            <a href="#" className="hover:text-primary">Privacy</a>
            <a href="#" className="hover:text-primary">Terms</a>
            <a href="#" className="hover:text-primary">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

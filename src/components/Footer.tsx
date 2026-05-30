import { Linkedin, Instagram, Twitter, Facebook, Youtube } from "lucide-react";
import logo from "@/assets/zentroverse-logo.jpg";

const cols = [
  {
    title: "Services",
    links: ["Website Development", "CRM Development", "ERP Development", "Performance Marketing", "Branding & Design", "Video Production"],
  },
  {
    title: "Company",
    links: ["About Us", "Our Work", "Careers", "Blog", "Contact"],
  },
  {
    title: "Platform",
    links: ["Lead Engine", "WhatsApp API", "Sales CRM", "Auto Follow-up", "Dialer", "Lifecycle"],
  },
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
              AI-driven business automation & growth systems for Indian MSMEs and dealerships.
            </p>
            <div className="text-sm text-secondary-foreground/70 leading-relaxed">
              <div className="font-semibold text-secondary-foreground mb-1">Zentroverse Global Pvt Ltd</div>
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

          {cols.map((col) => (
            <div key={col.title} className="lg:col-span-2">
              <div className="font-semibold mb-4 text-sm uppercase tracking-wider">{col.title}</div>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l}>
                    <a href="#" className="text-sm text-secondary-foreground/70 hover:text-primary transition-colors">{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="lg:col-span-2">
            <div className="font-semibold mb-4 text-sm uppercase tracking-wider">Contact</div>
            <ul className="space-y-2.5 text-sm text-secondary-foreground/70">
              <li><a href="mailto:hello@zentroverse.com" className="hover:text-primary transition-colors">hello@zentroverse.com</a></li>
              <li><a href="tel:+919999999999" className="hover:text-primary transition-colors">+91 99999 99999</a></li>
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

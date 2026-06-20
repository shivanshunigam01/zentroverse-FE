import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/zentroverse-logo.jpg";

const links = [
  { label: "About", href: "/#about" },
  { label: "Services", href: "/services" },
  { label: "Products", href: "/products" },
  { label: "Solutions", href: "/#solutions" },
  { label: "Work", href: "/#portfolio" },
  { label: "Blogs", href: "/blogs" },
  { label: "FAQ", href: "/#faq" },
  { label: "Contact", href: "/#contact" },
];

export const Navbar = () => {
  const location = useLocation();
  const onAutomation = location.pathname.startsWith("/automation");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-background/80 backdrop-blur-xl shadow-soft border-b border-border/50" : "bg-transparent"
      }`}
    >
      <nav className="container flex h-16 md:h-20 items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <img src={logo} alt="Zentroverse logo" className="h-9 w-9 rounded-lg object-cover" />
          <span className="font-extrabold text-lg tracking-tight">Zentroverse</span>
        </Link>

        <div className="hidden lg:flex items-center gap-7">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              {l.label}
            </a>
          ))}
        </div>

        <div className="hidden lg:flex items-center gap-3">
          {onAutomation ? (
            <Button variant="outline" size="sm" asChild>
              <Link to="/">Back to home</Link>
            </Button>
          ) : (
            <>
              <Button variant="outline" size="sm" asChild>
                <a href="/#contact">Book Consultation</a>
              </Button>
              <Button variant="hero" size="sm" asChild>
                <Link to="/automation">Explore ZentroBOT</Link>
              </Button>
            </>
          )}
        </div>

        <button className="lg:hidden p-2" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:hidden bg-background/95 backdrop-blur-xl border-t border-border"
        >
          <div className="container py-4 flex flex-col gap-3">
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-2 text-sm font-medium">
                {l.label}
              </a>
            ))}
            {onAutomation ? (
              <Button variant="outline" className="mt-2" asChild>
                <Link to="/" onClick={() => setOpen(false)}>Back to home</Link>
              </Button>
            ) : (
              <>
                <Button variant="outline" className="mt-2" asChild>
                  <a href="/#contact" onClick={() => setOpen(false)}>Book Consultation</a>
                </Button>
                <Button variant="hero" className="mt-2" asChild>
                  <Link to="/automation" onClick={() => setOpen(false)}>Explore ZentroBOT</Link>
                </Button>
              </>
            )}
          </div>
        </motion.div>
      )}
    </motion.header>
  );
};

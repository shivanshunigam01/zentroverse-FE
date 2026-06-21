import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/zentroverse-logo.jpg";
import { MAIN_NAV, SOLUTION_LINKS, INDUSTRY_LINKS } from "@/data/navConfig";
import { trackEvent } from "@/lib/analytics";

export const Navbar = () => {
  const location = useLocation();
  const onAutomation = location.pathname.startsWith("/automation");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [dropdown, setDropdown] = useState<"solutions" | "industries" | null>(null);
  const [mobileExpand, setMobileExpand] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setDropdown(null);
  }, [location.pathname]);

  const navLinkClass =
    "text-sm font-medium text-muted-foreground hover:text-foreground transition-colors py-2";

  const renderDropdown = (kind: "solutions" | "industries") => {
    const items = kind === "solutions" ? SOLUTION_LINKS : INDUSTRY_LINKS;
    return (
      <div
        className="absolute top-full left-0 pt-2 min-w-[280px]"
        onMouseEnter={() => setDropdown(kind)}
        onMouseLeave={() => setDropdown(null)}
      >
        <div className="rounded-xl border border-border bg-background/95 backdrop-blur-xl shadow-elegant p-2 max-h-[70vh] overflow-y-auto">
          {items.map((item) => (
            <Link
              key={item.label}
              to={item.href}
              className="block rounded-lg px-3 py-2.5 hover:bg-muted/60 transition-colors"
            >
              <div className="text-sm font-semibold">{item.label}</div>
              {"desc" in item && item.desc && (
                <div className="text-xs text-muted-foreground mt-0.5">{item.desc}</div>
              )}
            </Link>
          ))}
        </div>
      </div>
    );
  };

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-background/80 backdrop-blur-xl shadow-soft border-b border-border/50" : "bg-transparent"
      }`}
    >
      <nav className="container flex h-16 md:h-20 items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <img src={logo} alt="Zentroverse logo" className="h-9 w-9 rounded-lg object-cover" />
          <span className="font-extrabold text-lg tracking-tight hidden sm:inline">Zentroverse</span>
        </Link>

        <div className="hidden xl:flex items-center gap-1">
          {MAIN_NAV.map((item) => {
            if (item.dropdown) {
              return (
                <div
                  key={item.label}
                  className="relative px-2"
                  onMouseEnter={() => setDropdown(item.dropdown!)}
                  onMouseLeave={() => setDropdown(null)}
                >
                  <button
                    type="button"
                    className={`${navLinkClass} inline-flex items-center gap-1`}
                    onClick={() => setDropdown(dropdown === item.dropdown ? null : item.dropdown!)}
                  >
                    {item.label}
                    <ChevronDown className={`h-3.5 w-3.5 transition-transform ${dropdown === item.dropdown ? "rotate-180" : ""}`} />
                  </button>
                  {dropdown === item.dropdown && renderDropdown(item.dropdown)}
                </div>
              );
            }
            if (item.href.startsWith("/") && !item.href.includes("#")) {
              return (
                <Link key={item.label} to={item.href} className={`px-2 ${navLinkClass}`}>
                  {item.label}
                </Link>
              );
            }
            return (
              <a key={item.label} href={item.href} className={`px-2 ${navLinkClass}`}>
                {item.label}
              </a>
            );
          })}
        </div>

        <div className="hidden lg:flex items-center gap-2 shrink-0">
          {onAutomation ? (
            <Button variant="outline" size="sm" asChild>
              <Link to="/">Back to home</Link>
            </Button>
          ) : (
            <>
              <Button variant="outline" size="sm" asChild>
                <a href="/#audit" onClick={() => trackEvent("Audit Requested", { source: "nav" })}>
                  Free Audit
                </a>
              </Button>
              <Button variant="hero" size="sm" asChild>
                <a href="/#contact" onClick={() => trackEvent("Demo Requested", { source: "nav" })}>
                  Book Consultation
                </a>
              </Button>
            </>
          )}
        </div>

        <button className="xl:hidden p-2" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="xl:hidden bg-background/95 backdrop-blur-xl border-t border-border max-h-[85vh] overflow-y-auto"
          >
            <div className="container py-4 flex flex-col gap-1">
              {MAIN_NAV.map((item) => {
                if (item.dropdown) {
                  const expanded = mobileExpand === item.dropdown;
                  const items = item.dropdown === "solutions" ? SOLUTION_LINKS : INDUSTRY_LINKS;
                  return (
                    <div key={item.label}>
                      <button
                        type="button"
                        className="w-full flex items-center justify-between py-2.5 text-sm font-medium"
                        onClick={() => setMobileExpand(expanded ? null : item.dropdown!)}
                      >
                        {item.label}
                        <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`} />
                      </button>
                      {expanded && (
                        <div className="pl-3 pb-2 space-y-1 border-l border-border ml-2">
                          {items.map((sub) => (
                            <Link
                              key={sub.label}
                              to={sub.href}
                              onClick={() => setOpen(false)}
                              className="block py-2 text-sm text-muted-foreground hover:text-foreground"
                            >
                              {sub.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }
                if (item.href.startsWith("/") && !item.href.includes("#")) {
                  return (
                    <Link key={item.label} to={item.href} onClick={() => setOpen(false)} className="py-2.5 text-sm font-medium">
                      {item.label}
                    </Link>
                  );
                }
                return (
                  <a key={item.label} href={item.href} onClick={() => setOpen(false)} className="py-2.5 text-sm font-medium">
                    {item.label}
                  </a>
                );
              })}
              <Button variant="hero" className="mt-3" asChild>
                <a href="/#contact" onClick={() => setOpen(false)}>Book Consultation</a>
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

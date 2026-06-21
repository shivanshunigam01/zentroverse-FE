import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/zentroverse-logo.jpg";
import { MAIN_NAV, SOLUTION_LINKS, INDUSTRY_LINKS, resolveNavHref, isRouterLink } from "@/data/navConfig";
import { HeaderContactButtons } from "@/components/HeaderContactButtons";

const navLinkClass =
  "text-sm font-medium text-muted-foreground hover:text-foreground transition-colors py-2";

function NavAnchor({
  href,
  className,
  onClick,
  children,
}: {
  href: string;
  className?: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  const { pathname } = useLocation();
  const resolved = resolveNavHref(href, pathname);

  if (isRouterLink(href)) {
    return (
      <Link to={resolved} className={className} onClick={onClick}>
        {children}
      </Link>
    );
  }

  return (
    <a href={href} className={className} onClick={onClick}>
      {children}
    </a>
  );
}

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
  }, [location.pathname, location.hash]);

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
          <span className="brand-wordmark text-[0.65rem] sm:text-xs text-foreground hidden sm:inline">
            Zentroverse
          </span>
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
                  <NavAnchor
                    href={item.href}
                    className={`${navLinkClass} inline-flex items-center gap-1 px-0`}
                  >
                    {item.label}
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${dropdown === item.dropdown ? "rotate-180" : ""}`}
                    />
                  </NavAnchor>
                  {dropdown === item.dropdown && renderDropdown(item.dropdown)}
                </div>
              );
            }
            return (
              <div key={item.label} className="px-2">
                <NavAnchor href={item.href} className={navLinkClass}>
                  {item.label}
                </NavAnchor>
              </div>
            );
          })}
        </div>

        <div className="hidden lg:flex items-center gap-2 shrink-0">
          {onAutomation ? (
            <Button variant="outline" size="sm" asChild>
              <Link to="/">Back to home</Link>
            </Button>
          ) : (
            <HeaderContactButtons />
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
                      <div className="flex items-center justify-between">
                        <NavAnchor
                          href={item.href}
                          onClick={() => setOpen(false)}
                          className="py-2.5 text-sm font-medium flex-1"
                        >
                          {item.label}
                        </NavAnchor>
                        <button
                          type="button"
                          className="p-2"
                          aria-label={`Expand ${item.label}`}
                          onClick={() => setMobileExpand(expanded ? null : item.dropdown!)}
                        >
                          <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`} />
                        </button>
                      </div>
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
                return (
                  <NavAnchor
                    key={item.label}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="py-2.5 text-sm font-medium"
                  >
                    {item.label}
                  </NavAnchor>
                );
              })}
              {!onAutomation && (
                <div className="pt-4 mt-2 border-t border-border">
                  <HeaderContactButtons stack size="default" />
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

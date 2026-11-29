import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { UNSPLASH } from "@/data/unsplashImages";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <section className="relative pt-28 pb-20 overflow-hidden">
        <img
          src={UNSPLASH.indiaMarket}
          alt=""
          className="hero-media-photo absolute inset-0 h-full w-full object-cover"
          aria-hidden
        />
        <div className="absolute inset-0 bg-background/70" aria-hidden />
        <div className="absolute inset-0 bg-gradient-to-b from-background/98 to-background/90" aria-hidden />
        <div className="container relative max-w-lg text-center hero-media-panel mx-4 rounded-2xl border border-border/60 bg-background/95 backdrop-blur-md shadow-soft px-6 py-10">
          <p className="text-xs font-bold uppercase tracking-widest text-primary mb-2">404</p>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-3">Page not found</h1>
          <p className="text-muted-foreground mb-8 leading-relaxed">
            The link may be outdated or the page moved. Head back to the homepage or explore our services, products and
            Growth Hub tools.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button variant="hero" asChild>
              <Link to="/">Back to home</Link>
            </Button>
            <Button variant="outline-brand" asChild>
              <Link to="/services">Our services</Link>
            </Button>
            <Button variant="ghost" asChild>
              <Link to="/contact">Contact us</Link>
            </Button>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
};

export default NotFound;
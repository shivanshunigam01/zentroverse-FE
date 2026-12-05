import { Link } from "react-router-dom";
import { Building2, Handshake } from "lucide-react";

export const CredibilityStrip = () => (
  <div className="border-y border-border/60 bg-muted/25">
    <div className="container py-3.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs sm:text-[13px] text-muted-foreground">
      <span className="inline-flex items-center gap-1.5 font-medium">
        <Building2 className="h-3.5 w-3.5 text-primary" aria-hidden />
        Patna HQ · Pan-India delivery
      </span>
      <span className="hidden sm:inline text-border" aria-hidden>
        |
      </span>
      <Link
        to="/#automotive-oem-partnerships"
        className="inline-flex items-center gap-1.5 font-semibold text-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm text-center sm:text-left"
      >
        <Handshake className="h-3.5 w-3.5 text-primary" aria-hidden />
        OEM partnerships · Bajaj, Force & Tata
      </Link>
      <span className="hidden md:inline text-border" aria-hidden>
        |
      </span>
      <Link
        to="/#recognitions"
        className="hidden md:inline font-medium hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
      >
        Startup & MSME registrations
      </Link>
    </div>
  </div>
);
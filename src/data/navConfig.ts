/** Main site navigation — single source for Navbar & Footer */

export const SOLUTION_LINKS = [
  { label: "ZentroADS™", href: "/products/zentroads", desc: "Digital marketing & lead generation" },
  { label: "ZentroBOT™", href: "/products/zentrobot", desc: "WhatsApp API & chatbot automation" },
  { label: "ZentroFLOW™", href: "/products/zentroflow", desc: "Lead management & sales funnel" },
  { label: "ZentroOS™", href: "/products/zentroos", desc: "ERP, CRM, DMS & HRMS" },
  { label: "ZentroDIAL™", href: "/products/zentrodial", desc: "IVR, autodialer & call center" },
  { label: "ZentroSIGHT™", href: "/products/zentrosight", desc: "Dashboards, MIS & analytics" },
  { label: "ZentroTRACK™", href: "/products/zentrotrack", desc: "Field force tracking" },
  { label: "ZentroDEAL™", href: "/products/zentrodeal", desc: "Marketplace & lead exchange" },
  { label: "ZentroSURE™", href: "/products/zentrosure", desc: "Inspection & verification" },
  { label: "Business Consultancy", href: "/services/business-consultancy", desc: "Growth strategy & transformation" },
  { label: "Network Expansion", href: "/services/network-expansion", desc: "Dealer & franchise development" },
] as const;

export const INDUSTRY_LINKS = [
  { label: "Automotive", href: "/#industries" },
  { label: "EV & E-Rickshaw", href: "/#industries" },
  { label: "Manufacturing", href: "/#industries" },
  { label: "Retail", href: "/#industries" },
  { label: "Education", href: "/#industries" },
  { label: "Healthcare", href: "/#industries" },
  { label: "MSME", href: "/#industries" },
  { label: "Franchise Businesses", href: "/#industries" },
] as const;

export const MAIN_NAV = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/#about" },
  { label: "Solutions", href: "/#solutions", dropdown: "solutions" as const },
  { label: "Industries", href: "/#industries", dropdown: "industries" as const },
  { label: "Our Work", href: "/#portfolio" },
  { label: "Growth Hub", href: "/growth-hub" },
  { label: "Resources", href: "/#resources" },
  { label: "Gallery", href: "/#gallery" },
  { label: "Contact Us", href: "/#contact" },
] as const;

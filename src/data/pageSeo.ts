/** On-page SEO copy aligned with the Zentroverse keyword mapping sheet. */
export type PageSeoEntry = {
  title: string;
  description: string;
  h1?: string;
};

export const PAGE_SEO: Record<string, PageSeoEntry> = {
  "/": {
    title: "AI Business Growth Solutions | Zentroverse Global",
    description:
      "Zentroverse helps businesses grow with digital marketing, CRM, ERP, WhatsApp automation, analytics and network expansion solutions.",
    h1: "AI-Powered Business Growth Solutions",
  },
  "/services": {
    title: "Digital Marketing & Business Growth Services | Zentroverse",
    description:
      "Explore Zentroverse services for digital marketing, SEO, web development, consultancy, CRM, automation, WhatsApp AI and network expansion.",
    h1: "Digital Marketing & Business Growth Services",
  },
  "/services/digital-marketing": {
    title: "Digital Marketing Services | SEO & Online Marketing | Zentroverse",
    description:
      "Grow your business with digital marketing services including SEO, content marketing, performance campaigns, lead generation and conversion strategy.",
    h1: "Digital Marketing Services for Business Growth",
  },
  "/services/whatsapp-ai": {
    title: "WhatsApp AI Automation Services for Business | Zentroverse",
    description:
      "Automate customer conversations, lead nurturing and support with WhatsApp Business API, AI chatbots and intelligent workflows.",
    h1: "WhatsApp AI Automation Services",
  },
  "/digital-marketing-company-india": {
    title: "Digital Marketing Company in India | Zentroverse",
    description:
      "Zentroverse is a digital marketing company in India offering SEO, online marketing, content, performance campaigns and lead generation solutions.",
    h1: "Digital Marketing Company in India",
  },
  "/whatsapp-api-solutions": {
    title: "WhatsApp Business API Solutions | Automation & Integration",
    description:
      "Implement WhatsApp Business API solutions for customer engagement, automation, lead nurturing, notifications, chatbots and CRM integration.",
    h1: "WhatsApp API Solutions for Business",
  },
  "/crm-erp-solutions": {
    title: "CRM & ERP Solutions for Business | Zentroverse",
    description:
      "Streamline sales, customer management and operations with integrated CRM, ERP, automation and business management solutions.",
    h1: "CRM & ERP Solutions for Business Growth",
  },
  "/automotive-digital-marketing": {
    title: "Automotive Digital Marketing Agency in India | Zentroverse",
    description:
      "Grow automotive dealerships with digital marketing, SEO, lead generation, advertising, CRM and customer conversion solutions.",
    h1: "Automotive Digital Marketing Solutions",
  },
  "/locations/patna": {
    title: "Digital Marketing Agency in Patna | SEO & Web Development | Zentroverse",
    description:
      "Zentroverse is a digital marketing agency in Patna offering SEO, web development, online marketing, CRM, automation and business growth solutions.",
    h1: "Digital Marketing Agency in Patna",
  },
  "/lp/digital-marketing": {
    title: "Digital Marketing Services India | SEO, Ads & Lead Generation | Zentroverse",
    description:
      "SEO, social media marketing, Google & Meta Ads, website development and lead generation for businesses in India. Book a free consultation.",
    h1: "Digital Marketing That Drives Leads & Revenue",
  },
};

export function resolvePageSeo(
  path: string,
  fallback: PageSeoEntry,
): PageSeoEntry {
  const key = path.replace(/\/+$/, "") || "/";
  const mapped = PAGE_SEO[key];
  if (!mapped) return fallback;
  return {
    title: mapped.title,
    description: mapped.description,
    h1: mapped.h1 ?? fallback.h1,
  };
}

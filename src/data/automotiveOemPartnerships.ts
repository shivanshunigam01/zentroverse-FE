/** Homepage OEM partnership blocks — keep copy aligned with signed engagements. */

export type OemPartnershipHighlight = {
  title: string;
  body: string;
};

export type OemPartnershipBlock = {
  id: string;
  /** In-page anchor on service detail pages (e.g. Bajaj network expansion). */
  servicePageAnchorId?: string;
  eyebrow?: string;
  title: string;
  subtitle: string;
  paragraph: string;
  effectiveLabel: string;
  effectiveDate: string;
  relationship: string;
  ctaLabel?: string;
  ctaHref?: string;
  highlights: readonly OemPartnershipHighlight[];
  disclaimer: string;
  bannerSrc: string;
  bannerAlt: string;
};

export const BAJAJ_PARTNERSHIP: OemPartnershipBlock = {
  id: "bajaj-service-partner",
  servicePageAnchorId: "bajaj-engagement",
  eyebrow: "Automotive channel development",
  title: "Official Service Provider to Bajaj Auto Limited",
  subtitle: "Supporting Dealer & Sub-Dealer Network Expansion",
  paragraph:
    "Zentroverse Global Pvt. Ltd. is formally engaged by Bajaj Auto Limited to support dealer and sub-dealer network expansion through prospective partner identification, preliminary evaluation and business development coordination.",
  effectiveLabel: "Agreement effective",
  effectiveDate: "30 September 2026",
  relationship: "Non-exclusive service provider",
  ctaLabel: "Explore Channel Expansion Services",
  ctaHref: "/services/network-expansion#bajaj-engagement",
  highlights: [
    {
      title: "Identify & engage prospects",
      body: "Prospective dealer and sub-dealer identification with preliminary discussions and documentation.",
    },
    {
      title: "Screen & assess",
      body: "Business capability and market assessments with preliminary screening against agreed criteria.",
    },
    {
      title: "Coordinate onboarding",
      body: "Applicant recommendations and coordination during evaluation — final selection remains with Bajaj Auto.",
    },
  ],
  disclaimer:
    "Under a Services Agreement effective 30 September 2026, Zentroverse acts as a non-exclusive service provider. Bajaj Auto Limited retains sole discretion over dealer and sub-dealer approval. Zentroverse does not appoint dealerships or act as an authorized Bajaj dealer.",
  bannerSrc: "/images/bajaj/bajaj-zentroverse-partnership-banner.jpg",
  bannerAlt:
    "Bajaj Auto and Zentroverse Global — official service provider for dealer and sub-dealer network expansion",
};

export const FORCE_MOTORS_PARTNERSHIP: OemPartnershipBlock = {
  id: "force-motors-partnership",
  title: "Strategic Digital Engagement with Force Motors",
  subtitle: "Force Dealer & Channel Network",
  paragraph:
    "Zentroverse Global Pvt. Ltd. supports Force Motors with strategic digital programs for the Force dealer and channel network — amplifying reach through social media and structured lead generation aligned with OEM marketing objectives.",
  effectiveLabel: "Engagement effective",
  effectiveDate: "1 November 2026",
  relationship: "Strategic digital engagement",
  ctaLabel: "Talk to Our Automotive Team",
  ctaHref: "/contact?interest=Force%20Motors%20digital%20engagement#contact-form",
  highlights: [
    {
      title: "Social media",
      body: "Channel-consistent content and campaigns that support dealer visibility and regional demand.",
    },
    {
      title: "Lead generation",
      body: "Targeted capture and qualification flows that connect prospects to the Force dealer network.",
    },
    {
      title: "Channel coordination",
      body: "Reporting and cadence with Force stakeholders — final brand and network decisions remain with Force Motors.",
    },
  ],
  disclaimer:
    "Engagement effective 1 November 2026. Zentroverse provides marketing and lead-generation services as agreed with Force Motors. Zentroverse does not appoint dealerships or act as an authorized Force dealer.",
  bannerSrc: "/images/automotive/force-motors-zentroverse-engagement-banner.jpg",
  bannerAlt: "Force Motors and Zentroverse — strategic digital engagement for the Force dealer and channel network",
};

export const TATA_MOTORS_PARTNERSHIP: OemPartnershipBlock = {
  id: "tata-motors-partnership",
  title: "Strategic Digital Partnership with Tata Motors",
  subtitle: "Product Promotion & Demand Generation",
  paragraph:
    "Zentroverse partners with Tata Motors Commercial Vehicles on integrated digital initiatives — product promotion, content creation, lead generation, and bulk messaging — to build awareness and demand in priority segments.",
  effectiveLabel: "Engagement effective",
  effectiveDate: "10 October 2026",
  relationship: "Strategic digital partnership",
  ctaLabel: "Talk to Our Automotive Team",
  ctaHref: "/contact?interest=Tata%20Motors%20digital%20partnership#contact-form",
  highlights: [
    {
      title: "Product promotion",
      body: "Campaigns and creative that highlight Tata Motors commercial vehicle lines and offers.",
    },
    {
      title: "Content creation",
      body: "Video and social assets tailored for product storytelling and dealer-ready distribution.",
    },
    {
      title: "Lead generation & messaging",
      body: "Funnel-based demand capture plus bulk messaging programs where approved by Tata Motors.",
    },
  ],
  disclaimer:
    "Engagement effective 10 October 2026. Programs run under Tata Motors Commercial Vehicles guidance. Zentroverse does not appoint dealerships or act as an authorized Tata Motors dealer.",
  bannerSrc: "/images/automotive/tata-motors-zentroverse-partnership-banner.jpg",
  bannerAlt:
    "Tata Motors Commercial Vehicles and Zentroverse — strategic digital partnership for product promotion and demand generation",
};

export const AUTOMOTIVE_OEM_PARTNERSHIPS: readonly OemPartnershipBlock[] = [
  BAJAJ_PARTNERSHIP,
  FORCE_MOTORS_PARTNERSHIP,
  TATA_MOTORS_PARTNERSHIP,
];

export const BAJAJ_LOGO_SRC = "/images/pulsar/bajaj-logo.png";
export const BAJAJ_PARTNERSHIP_BANNER_SRC = BAJAJ_PARTNERSHIP.bannerSrc;
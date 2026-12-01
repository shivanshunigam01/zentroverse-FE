/** Primary SEO copy — Channel Expansion & Dealer Network Development (canonical: /services/network-expansion). */

export const CHANNEL_EXPANSION_CANONICAL = "/services/network-expansion";

/** Homepage / marketing banners (Cloudinary, no transforms). */
export const CHANNEL_EXPANSION_HERO_DESKTOP =
  "https://res.cloudinary.com/pg8p34eu/image/upload/v1796116577/Zentroverse_Channel_Expansion_in_India.png";

export const CHANNEL_EXPANSION_HERO_MOBILE =
  "https://res.cloudinary.com/pg8p34eu/image/upload/v1796116701/8e5bab8f-7a5c-4ae5-b82d-5fc51dcde6d3.png";

export const CHANNEL_EXPANSION_SEO = {
  title: "Channel Expansion & Dealer Network Development | Zentroverse Global",
  description:
    "Dealer & sub-dealer scouting, distributor recruitment, franchise expansion and retailer network development for manufacturers, OEMs and brands across India — from Patna, pan-India.",
  h1: "Channel Expansion & Dealer Network Development",
  tagline: "Your brand. New markets. The right channel partners.",
};

export const CHANNEL_EXPANSION_INTRO =
  "Zentroverse Global helps manufacturers, OEMs and brands identify, evaluate and recruit dealers, distributors, franchisees and retail partners to expand across India — combining structured consulting, territory planning and digital execution.";

export const CHANNEL_EXPANSION_PILLARS = [
  {
    id: "dealer-scouting",
    title: "Dealer & Sub-Dealer Scouting",
    summary:
      "Territory-based scouting, partner profiling, suitability scoring and shortlisting aligned to your network policy.",
    icon: "users",
  },
  {
    id: "distributor-recruitment",
    title: "Distributor Recruitment",
    summary:
      "End-to-end distributor appointment — market sizing, pipeline building, diligence and onboarding readiness.",
    icon: "package",
  },
  {
    id: "franchise-expansion",
    title: "Franchise Expansion",
    summary:
      "Franchisee identification, disclosure alignment, launch playbooks and expansion milestone tracking.",
    icon: "store",
  },
  {
    id: "retailer-network",
    title: "Retailer Network Development",
    summary:
      "Retail partner mapping, category rollout and performance cadence for multi-location retail growth.",
    icon: "shop",
  },
  {
    id: "automotive-dealer",
    title: "Automotive Dealer Development",
    summary:
      "Dealer recruitment and network programmes for automotive, EV and allied mobility — including engagement support.",
    icon: "car",
  },
] as const;

export const CHANNEL_EXPANSION_PROCESS = [
  { step: "01", title: "Discovery & scope", detail: "Objectives, network policy, target territories and partner profile." },
  { step: "02", title: "Market mapping", detail: "Territory evaluation, whitespace analysis and competitive landscape." },
  { step: "03", title: "Partner pipeline", detail: "Scouting, outreach, qualification and management reporting." },
  { step: "04", title: "Engagement & onboarding", detail: "Appointments, documentation, training and go-live support." },
  { step: "05", title: "Monitor & optimise", detail: "KPI reviews, channel audits and expansion roadmap updates." },
];

export const CHANNEL_EXPANSION_DELIVERABLES = [
  "Territory & market mapping report",
  "Partner pipeline and status tracker",
  "Scouting / recruitment campaign plan",
  "Partner evaluation scorecards",
  "Onboarding & engagement playbook",
  "Periodic network performance review",
];

export const CHANNEL_EXPANSION_RELATED_LINKS = [
  { label: "Business Consultancy", href: "/services/business-consultancy" },
  { label: "Digital Marketing", href: "/services/digital-marketing" },
  { label: "Automotive industry", href: "/industries#automotive" },
  { label: "Dealer network blog", href: "/blogs/how-to-expand-dealer-networks-in-india" },
  { label: "Dealer network calculator", href: "/growth-hub/tools/dealer-network-potential" },
];

export const CHANNEL_SECTORS = [
  "Automotive",
  "EV & Mobility",
  "FMCG",
  "Manufacturing",
  "Education",
  "Retail",
  "Franchise",
  "Other",
] as const;

export const PARTNER_CATEGORIES = [
  "Dealer",
  "Sub-dealer",
  "Distributor",
  "Franchisee",
  "Retailer",
  "Multi-brand outlet",
] as const;

export const INVESTMENT_RANGES = [
  "Below ₹25 lakh",
  "₹25 lakh – ₹1 crore",
  "₹1 crore – ₹5 crore",
  "Above ₹5 crore",
  "Prefer not to say",
] as const;
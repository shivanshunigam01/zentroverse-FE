import {
  CANONICAL_SITE_URL,
  SITE_ADDRESS_MULTILINE,
  SITE_EMAIL,
  SITE_PHONE_DISPLAY,
  SITE_SOCIAL_CMS,
  SITE_WHATSAPP_DIGITS,
  SITE_HOURS_DISPLAY,
} from "@/config/site";
import { DEFAULT_WORKS } from "@/data/defaultWorks";
import { HERO } from "@/data/homeContent";
import { FAQ_ITEMS, META, BRAND_TAGLINE } from "@/data/seoContent";
import { GOOGLE_BUSINESS_PROFILE_URL } from "@/lib/googleBusiness";
import { normalizeCompanyProfile } from "@/lib/cms/normalizeCompany";
import type { CmsContent } from "./types";

export const CMS_CACHE_KEY = "zv_cms_cache";

export const DEFAULT_CMS: CmsContent = {
  hero: {
    headline: HERO.headline,
    tagline: HERO.tagline,
    subheadline: HERO.subheadline,
  },
  meta: {
    title: META.title,
    description: META.description,
  },
  company: normalizeCompanyProfile({
    legalName: "Zentroverse Global Pvt. Ltd.",
    tagline: BRAND_TAGLINE,
    address: SITE_ADDRESS_MULTILINE,
    gstin: "10AACCZ7470L1Z3",
    email: SITE_EMAIL,
    website: CANONICAL_SITE_URL,
    phone: import.meta.env.VITE_CONTACT_PHONE?.trim() || SITE_PHONE_DISPLAY,
    whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER?.trim() || SITE_WHATSAPP_DIGITS,
    whatsappMessage: "Hi Zentroverse, I'd like to learn more about your business growth solutions.",
    hours: SITE_HOURS_DISPLAY,
    bankName: "",
    accountName: "Zentroverse Global Pvt. Ltd.",
    accountNumber: "",
    ifsc: "",
    upi: "",
    googleBusinessUrl:
      import.meta.env.VITE_GOOGLE_BUSINESS_URL?.trim() || GOOGLE_BUSINESS_PROFILE_URL,
    social: SITE_SOCIAL_CMS,
  }),
  galleryCategories: [
    "Client Meetings",
    "Dealer Events",
    "Training Programs",
    "Digital Campaigns",
    "Network Expansion Activities",
    "Field Activities",
    "Product Demos",
  ],
  works: DEFAULT_WORKS.map((w) => ({ ...w })),
  caseStudies: [
    {
      id: "cs-1",
      title: "EV Network Expansion for ZFORCE",
      problem: "New brand with limited dealer presence.",
      solution: "Market mapping, dealer scouting, partner engagement.",
      outcome: "6 dealers onboarded and 20 prospects under engagement.",
      tags: ["Network Expansion", "EV"],
      imageUrl: "",
    },
    {
      id: "cs-2",
      title: "Automotive Dealer Digital Transformation",
      problem: "Fragmented marketing and no lead tracking.",
      solution: "ZentroADS campaigns, ZentroBOT WhatsApp, ZentroFLOW CRM.",
      outcome: "3× increase in qualified leads within 90 days.",
      tags: ["Digital Marketing", "CRM", "WhatsApp"],
      imageUrl: "",
    },
    {
      id: "cs-3",
      title: "Lead Management Platform",
      problem: "Sales team losing follow-ups and hot leads.",
      solution: "ZentroFLOW funnel automation with scoring and reminders.",
      outcome: "40% improvement in lead-to-sale conversion.",
      tags: ["Lead Management", "Automation"],
      imageUrl: "",
    },
    {
      id: "cs-4",
      title: "Dealer Network Expansion Program",
      problem: "Need to scale from 12 to 36 dealers in new territories.",
      solution: "Territory mapping, recruitment, onboarding playbooks.",
      outcome: "28 new dealer appointments in 6 months.",
      tags: ["Dealer Development"],
      imageUrl: "",
    },
    {
      id: "cs-5",
      title: "Virtual Showroom Platform",
      problem: "Low footfall and no digital sales channel.",
      solution: "Digital showroom, test-drive booking, WhatsApp nurture.",
      outcome: "Online inquiries matched showroom walk-ins.",
      tags: ["Digital Transformation"],
      imageUrl: "",
    },
  ],
  testimonials: [
    {
      id: "t-1",
      quote:
        "We improved our lead engagement and conversion process significantly through Zentroverse solutions.",
      name: "Rajesh Kumar",
      company: "Multi-brand Automotive Dealer",
      designation: "Managing Director",
      rating: 5,
      mediaType: "video",
      videoUrl: "",
      thumbnailUrl: "",
    },
    {
      id: "t-2",
      quote: "Their network expansion expertise helped us onboard dealers faster across new territories.",
      name: "Amit Sharma",
      company: "Regional OEM Head",
      designation: "VP Sales & Marketing",
      rating: 5,
      mediaType: "video",
      videoUrl: "",
      thumbnailUrl: "",
    },
    {
      id: "t-3",
      quote: "From CRM to WhatsApp automation — everything works as one integrated growth system.",
      name: "Priya Menon",
      company: "Fleet & Logistics Operator",
      designation: "Operations Head",
      rating: 5,
      mediaType: "video",
      videoUrl: "",
      thumbnailUrl: "",
    },
  ],
  gallery: [
    {
      id: "gal-patna-hq",
      category: "Team",
      mediaType: "image",
      url: "https://images.unsplash.com/photo-1596524430615-b46475dd0c66?auto=format&fit=crop&w=800&q=80",
      caption: "Strategy and delivery sessions with MSME and dealer clients across Bihar.",
      alt: "Indian city skyline representing Patna operations",
    },
    {
      id: "gal-dealer-meet",
      category: "Network",
      mediaType: "image",
      url: "https://images.unsplash.com/photo-1582510001155-0886fd67d7d4?auto=format&fit=crop&w=800&q=80",
      caption: "On-ground market mapping and partner outreach in tier-2 Indian cities.",
      alt: "Busy Indian marketplace",
    },
    {
      id: "gal-digital-campaigns",
      category: "Marketing",
      mediaType: "image",
      url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
      caption: "Meta and Google Ads optimization with CRM-attributed ROI dashboards.",
      alt: "Analytics dashboard on laptop",
    },
    {
      id: "gal-automotive",
      category: "Automotive",
      mediaType: "image",
      url: "https://images.unsplash.com/photo-1494976388531-105105bad957?auto=format&fit=crop&w=800&q=80",
      caption: "Showroom-ready lead funnels for multi-brand dealerships in India.",
      alt: "Cars at dealership",
    },
  ],
  productDemos: [],
  faqs: FAQ_ITEMS.map((f) => ({ ...f })),
  updatedAt: null,
};

export function mergeCms(partial?: Partial<CmsContent> | null): CmsContent {
  if (!partial) return structuredClone(DEFAULT_CMS);
  const merged: CmsContent = {
    ...DEFAULT_CMS,
    ...partial,
    hero: { ...DEFAULT_CMS.hero, ...partial.hero },
    meta: { ...DEFAULT_CMS.meta, ...partial.meta },
    company: { ...DEFAULT_CMS.company, ...partial.company, social: partial.company?.social ?? DEFAULT_CMS.company.social },
    caseStudies: Array.isArray(partial.caseStudies) ? partial.caseStudies : DEFAULT_CMS.caseStudies,
    works: Array.isArray(partial.works) ? partial.works : DEFAULT_CMS.works,
    testimonials: Array.isArray(partial.testimonials) ? partial.testimonials : DEFAULT_CMS.testimonials,
    gallery: Array.isArray(partial.gallery) ? partial.gallery : DEFAULT_CMS.gallery,
    productDemos: Array.isArray(partial.productDemos) ? partial.productDemos : DEFAULT_CMS.productDemos,
    galleryCategories: Array.isArray(partial.galleryCategories) ? partial.galleryCategories : DEFAULT_CMS.galleryCategories,
    faqs: Array.isArray(partial.faqs) ? partial.faqs : DEFAULT_CMS.faqs,
  };
  merged.company = normalizeCompanyProfile(merged.company);
  return merged;
}

export function readCmsCache(): CmsContent | null {
  try {
    const raw = localStorage.getItem(CMS_CACHE_KEY);
    if (!raw) return null;
    return mergeCms(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function writeCmsCache(cms: CmsContent) {
  localStorage.setItem(CMS_CACHE_KEY, JSON.stringify(cms));
}

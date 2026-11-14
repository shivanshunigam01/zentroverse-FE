import type { WorkItem } from "@/lib/cms/types";
import { workImageForCategory } from "@/data/unsplashImages";

/** Works removed from public portfolio (may still exist in CMS until admin deletes). */
const HIDDEN_WORK_IDS = new Set([
  "work-travelodeal",
  "work-zentroverse",
  "work-dummy-test",
]);

function isHiddenPortfolioWork(w: WorkItem): boolean {
  if (HIDDEN_WORK_IDS.has(w.id)) return true;
  if (/travelodeal/i.test(w.title)) return true;
  const url = w.url?.trim().toLowerCase() ?? "";
  if (
    url.includes("zentroverse.com") &&
    !url.includes("zentrosure") &&
    !url.includes("automation.zentroverse")
  ) {
    return true;
  }
  if (/^zentroverse(\s|$|demo)/i.test(w.title.trim())) return true;
  return false;
}

export function filterPublicWorks(works: WorkItem[]): WorkItem[] {
  return works.filter((w) => !isHiddenPortfolioWork(w));
}

/** Full portfolio seed — your-portfolio-space-dbc11b0a /projects */
const DEFAULT_WORKS_RAW: WorkItem[] = [
  {
    id: "work-punya",
    title: "Punya Autowheels Platform",
    category: "Automobile",
    url: "https://www.punyaautowheels.com/",
    tech: ["React.js", "Node.js", "Express.js", "MySQL", "AWS"],
    description:
      "Engineered a full-scale digital platform for an automobile dealership, designed to streamline vehicle showcasing, customer inquiries, and lead management. The system focuses on performance, scalability, and SEO to support business growth and online visibility.",
    features: [
      "Dynamic vehicle listing with detailed specifications",
      "Lead generation system with inquiry tracking",
      "SEO-optimized architecture for higher search visibility",
      "Fully responsive and performance-optimized frontend",
      "Scalable backend APIs for handling user requests",
    ],
    imageUrl: "",
  },
  {
    id: "work-hybajaj",
    title: "HY Bajaj — Muzaffarpur",
    category: "Automobile",
    url: "https://www.hybajaj.com/",
    tech: ["React.js", "Next.js", "Node.js", "SEO"],
    description:
      "Premium Bajaj motorcycle dealership website for Muzaffarpur — model line-up, Chetak EV, finance and test-ride flows with a conversion-focused rider experience and dealer branding.",
    features: [
      "Motorcycle & EV catalog with filtered model browsing",
      "Test ride and call-to-action booking flows",
      "Branch, finance and multi-category navigation",
      "Performance-oriented responsive UI for mobile shoppers",
    ],
    imageUrl: "/images/works/hybajaj-hero.jpg",
  },
  {
    id: "work-vikramshila",
    title: "Vikramshila Automobiles",
    category: "Automobile",
    url: "https://www.vikramshilaautomobiles.com/",
    tech: ["React.js", "Next.js", "Node.js"],
    description:
      "Developed a high-performance dealership website focused on enhancing customer engagement and improving conversion rates. Implemented a clean UI with structured navigation and optimized rendering to ensure fast loading speeds.",
    features: [
      "Structured vehicle catalog with detailed views",
      "Integrated inquiry and contact system",
      "Optimized frontend rendering for performance",
      "Mobile-first responsive design",
    ],
    imageUrl: "",
  },
  {
    id: "work-vinfast",
    title: "Patliputra VinFast",
    category: "EV",
    url: "https://patliputravinfast.in/",
    tech: ["Next.js", "React.js", "REST APIs"],
    description:
      "Built a modern EV dealership platform aimed at promoting electric mobility through an engaging and visually rich interface. Focused on brand storytelling, performance optimization, and seamless user interaction.",
    features: [
      "EV product showcase with modern UI/UX",
      "Lead capture and inquiry system",
      "High-performance rendering using Next.js",
      "Clean and minimal design for better engagement",
    ],
    imageUrl: "",
  },
  {
    id: "work-patliputra-group",
    title: "Patliputra Group",
    category: "Corporate",
    url: "https://patliputragroup.com/",
    tech: ["React.js", "Node.js"],
    description:
      "Designed and developed a corporate website representing multiple business verticals under one umbrella. Focused on structured content delivery, brand positioning, and scalable architecture.",
    features: [
      "Multi-business structured layout",
      "SEO-friendly page architecture",
      "Clean navigation and UI consistency",
      "Scalable and maintainable frontend",
    ],
    imageUrl: "",
  },
  {
    id: "work-nanak",
    title: "Nanak Accountants",
    category: "Finance",
    url: "https://nanakaccountants.com.au/",
    tech: ["Next.js", "React.js"],
    description:
      "Created a professional accounting services platform tailored for an international client, focusing on trust, clarity, and conversion. Emphasized SEO optimization and clean UI to enhance credibility.",
    features: [
      "Professional and minimal UI design",
      "Service-focused content architecture",
      "SEO optimization for local visibility",
      "Contact and consultation integration",
    ],
    imageUrl: "/images/works/nanak-accountants-hero.png",
  },
  {
    id: "work-amarjyoti",
    title: "Amar Jyoti Upload System",
    category: "Tools",
    url: "https://amarjyoti-flax.vercel.app/upload",
    tech: ["React.js", "Node.js", "Cloud Storage"],
    description:
      "Developed a secure and efficient document upload system for managing user submissions. Implemented validation, secure storage handling, and a simple UI to ensure smooth document processing.",
    features: [
      "Secure file upload system",
      "Backend storage integration",
      "Input validation and error handling",
      "Lightweight and fast UI",
    ],
    imageUrl: "",
  },
  {
    id: "work-zforce",
    title: "ZForce EV",
    category: "EV",
    url: "https://www.zforceev.com/",
    tech: ["Next.js", "React.js"],
    description:
      "Built a visually engaging EV platform showcasing next-generation electric mobility solutions. Focused on animations, performance, and responsive design to deliver a premium user experience.",
    features: [
      "Interactive product showcase",
      "Smooth animations and transitions",
      "Responsive and modern UI",
      "Performance-optimized frontend",
    ],
    imageUrl: "",
  },
  {
    id: "work-luxury-bus",
    title: "Luxury Bus Rental",
    category: "Travel",
    url: "https://www.luxurybusrental.in/",
    tech: ["React.js", "Node.js"],
    description:
      "Developed a lead-generation focused platform for luxury transportation services. Designed with a conversion-first approach to maximize booking inquiries and user engagement.",
    features: [
      "Booking and inquiry system",
      "Service listing with structured information",
      "Mobile-optimized UI",
      "Conversion-focused layout",
    ],
    imageUrl: "/images/works/luxury-bus-rental-hero.jpg",
  },
  {
    id: "work-derxo",
    title: "Derxo Platform",
    category: "SaaS",
    url: "https://www.derxo.com/",
    tech: ["Next.js", "Node.js"],
    description:
      "Engineered a scalable SaaS platform with a focus on modular architecture and API-driven data handling. Designed for flexibility, performance, and future scalability.",
    features: [
      "API-driven architecture",
      "Clean and scalable UI",
      "Modular frontend structure",
      "Optimized performance",
    ],
    imageUrl: "",
  },
  {
    id: "work-true-hospitals",
    title: "True Hospitals",
    category: "Healthcare",
    url: "https://truehospitals.com/",
    tech: ["React.js", "Next.js"],
    description:
      "Built a healthcare platform to streamline patient interaction and present hospital services effectively. Focused on accessibility, clean design, and structured content delivery.",
    features: [
      "Service and department listings",
      "Informational pages for patients",
      "Responsive UI for all devices",
      "Clean and accessible design",
    ],
    imageUrl: "",
  },
  {
    id: "work-zentrosure",
    title: "Zentrosure",
    category: "Insurance",
    url: "https://zentrosure.com/",
    tech: ["Node.js", "React.js", "MySQL"],
    description:
      "Developed an insurance-tech platform capable of handling structured data, policy listings, and user interactions. Focused on secure backend architecture and scalable API integration.",
    features: [
      "Insurance product management",
      "Secure backend system",
      "API integrations",
      "Scalable architecture",
    ],
    imageUrl: "",
  },
  {
    id: "work-cashivanand",
    title: "Cashivanand",
    category: "Finance",
    url: "https://cashivanand.com/",
    tech: ["React.js", "Node.js"],
    description:
      "Designed a financial services platform with a focus on clean UI, structured navigation, and lead generation. Optimized for SEO and user engagement.",
    features: [
      "Financial service presentation",
      "Lead generation system",
      "Clean and minimal UI",
      "SEO-friendly architecture",
    ],
    imageUrl: "",
  },
  {
    id: "work-twinklingz",
    title: "Twinklingz by Priya Kaur",
    category: "Retail",
    url: "https://www.twinklingz.com/",
    tech: ["React.js", "Next.js", "E-commerce", "SEO"],
    description:
      "Luxury jewellery e-commerce for Twinklingz — collections for necklaces, earrings, bracelets and festive campaigns with a premium brand experience and secure checkout.",
    features: [
      "Category-led catalogue and bestseller merchandising",
      "Festive sale and promotional banners",
      "Wishlist and cart-ready shopping UX",
      "Editorial hero storytelling for the brand",
    ],
    imageUrl: "/images/works/twinklingz-hero.png",
  },
  {
    id: "work-svr-laticare",
    title: "SVR Hospital & Group",
    category: "Healthcare",
    url: "https://www.laticaresvrindia.com/",
    tech: ["React.js", "Next.js", "Node.js", "SEO"],
    description:
      "Multi-initiative healthcare and group website for SVR Hospital, tile adhesive and SVR Trust — appointment booking, service discovery and a credible brand presence across care, innovation and community impact.",
    features: [
      "Hospital services, trust and product lines in one experience",
      "Appointment and emergency contact flows",
      "Hero storytelling and initiative navigation",
      "Mobile-responsive healthcare UI",
    ],
    imageUrl: "/images/works/svr-hospital-hero.png",
  },
  {
    id: "work-neuro-vihar",
    title: "Neuro Vihar Digital",
    category: "Healthcare",
    url: "https://neuro-vihar-digital-58.vercel.app/",
    tech: ["Next.js", "React.js"],
    description:
      "Developed a modern healthcare interface focusing on usability, performance, and clean design. Ensured fast loading speeds and responsive experience for all users.",
    features: [
      "Responsive UI design",
      "Fast performance",
      "Clean and minimal interface",
      "Structured content delivery",
    ],
    imageUrl: "",
  },
];

export const DEFAULT_WORKS: WorkItem[] = DEFAULT_WORKS_RAW.map((w) => ({
  ...w,
  imageUrl: w.imageUrl?.trim() || workImageForCategory(w.category),
}));

const DEFAULT_BY_ID = new Map(DEFAULT_WORKS.map((w) => [w.id, w]));

function normalizeWorkUrl(url: string | undefined): string {
  const raw = url?.trim().toLowerCase() ?? "";
  if (!raw) return "";
  try {
    const parsed = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    return `${parsed.hostname}${parsed.pathname}`.replace(/\/$/, "");
  } catch {
    return raw.replace(/\/$/, "");
  }
}

function findDefaultWork(work: WorkItem): WorkItem | undefined {
  const byId = DEFAULT_BY_ID.get(work.id);
  if (byId) return byId;
  const target = normalizeWorkUrl(work.url);
  if (!target) return undefined;
  return DEFAULT_WORKS.find((w) => normalizeWorkUrl(w.url) === target);
}

/** Best image for a portfolio card (local hero → CMS → default → category Unsplash). */
export function resolveWorkDisplayImage(work: WorkItem): string {
  const def = findDefaultWork(work);
  const defaultImage = def?.imageUrl?.trim() ?? "";
  const cmsImage = work.imageUrl?.trim() ?? "";

  if (defaultImage.startsWith("/")) return defaultImage;
  if (cmsImage) return cmsImage;
  if (defaultImage) return defaultImage;
  return workImageForCategory(work.category);
}

function withResolvedImages(works: WorkItem[]): WorkItem[] {
  return works.map((w) => ({ ...w, imageUrl: resolveWorkDisplayImage(w) }));
}

/** API/CMS list with local defaults for portfolio entries not yet synced server-side. */
export function resolvePublicWorks(works: WorkItem[]): WorkItem[] {
  const base = filterPublicWorks(works.length > 0 ? works : DEFAULT_WORKS);
  let list = withResolvedImages(base);
  const pinnedIds = ["work-hybajaj", "work-nanak", "work-svr-laticare", "work-twinklingz"] as const;
  for (const id of [...pinnedIds].reverse()) {
    const item = DEFAULT_WORKS.find((w) => w.id === id);
    if (item && !list.some((w) => w.id === id)) {
      list = [{ ...item, imageUrl: resolveWorkDisplayImage(item) }, ...list];
    }
  }
  return list;
}

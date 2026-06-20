import {
  Megaphone, LayoutDashboard, MessageCircle, PhoneCall, Workflow,
  BarChart3, MapPin, ShoppingCart, ShieldCheck, Target, Brain,
  Headphones, TrendingUp, Factory, Settings, Bot, GraduationCap as TrainingIcon, Briefcase,
} from "lucide-react";

import { BRAND_TAGLINE, BRAND_STATEMENT } from "@/data/seoContent";

export const HERO = {
  badge: "Zentroverse Global Pvt. Ltd.",
  headline: "AI-Powered Business Growth & Digital Transformation Solutions",
  tagline: BRAND_TAGLINE,
  subheadline:
    "Helping businesses accelerate sales, marketing, operations, customer engagement and network expansion through AI business solutions, CRM, ERP, WhatsApp API, lead management software and business growth consulting — for enterprises, dealerships and MSMEs across India.",
  ctas: [
    { label: "Book Free Consultation", href: "#contact", variant: "hero" as const },
    { label: "Explore Solutions", href: "#solutions", variant: "outline-brand" as const },
    { label: "Request Demo", href: "#contact", variant: "outline" as const },
  ],
};

export const WHO_WE_ARE = {
  heading: "Who We Are",
  intro:
    `${BRAND_STATEMENT}. Zentroverse Global Pvt. Ltd. is an AI business solutions and digital transformation company helping organizations leverage CRM, ERP, WhatsApp API, lead management software, performance marketing and strategic consulting to scale faster.`,
  specialize:
    "We specialize in creating integrated ecosystems that improve:",
  pillars: [
    "Revenue Growth",
    "Lead Generation",
    "Customer Engagement",
    "Operational Efficiency",
    "Dealer & Channel Development",
    "Digital Transformation",
    "Customer Retention",
  ],
  closing:
    "With expertise across Automotive, Manufacturing, Retail, Service and MSME sectors, we enable businesses to move from traditional operations to intelligent growth systems.",
};

export const WHAT_WE_DO = [
  {
    title: "Digital Growth",
    icon: Megaphone,
    color: "from-rose-500 to-brand-pink",
    items: ["Meta Ads", "Google Ads", "SEO", "Social Media Management", "Performance Marketing"],
  },
  {
    title: "Software & Automation",
    icon: LayoutDashboard,
    color: "from-brand-blue to-primary",
    items: ["ERP", "CRM", "DMS", "Mobile Apps", "Custom Software"],
  },
  {
    title: "AI & Communication",
    icon: Bot,
    color: "from-emerald-500 to-primary",
    items: ["WhatsApp API", "Chatbots", "Voice Bots", "IVR", "Autodialer"],
  },
  {
    title: "Business Intelligence",
    icon: BarChart3,
    color: "from-blue-600 to-brand-purple",
    items: ["Dashboards", "Analytics", "MIS", "Reporting", "Data Insights"],
  },
  {
    title: "Consulting",
    icon: Briefcase,
    color: "from-brand-purple to-brand-pink",
    items: ["Business Growth", "Sales Transformation", "Network Expansion", "Process Improvement"],
  },
  {
    title: "Training",
    icon: TrainingIcon,
    color: "from-amber-500 to-orange-500",
    items: ["Sales Training", "Digital Training", "Leadership Programs", "Dealer Development"],
  },
];

export const WHY_CHOOSE = [
  { icon: Target, title: "End-to-End Solution", desc: "From Lead Generation to Sales Conversion." },
  { icon: Factory, title: "Industry Expertise", desc: "Automotive, Retail, Manufacturing, Service and MSME." },
  { icon: Brain, title: "Technology Driven", desc: "AI, Automation, CRM and Analytics." },
  { icon: TrendingUp, title: "Business First Approach", desc: "We focus on ROI, not just software." },
  { icon: Settings, title: "Customizable Solutions", desc: "Tailor-made for every business." },
  { icon: Headphones, title: "Dedicated Support", desc: "Consultants, Developers and Growth Experts." },
];

export const IMPACT_STATS = [
  { value: "100+", label: "Projects Delivered" },
  { value: "50+", label: "Businesses Digitized" },
  { value: "10+", label: "Industry Verticals" },
  { value: "50000+", label: "Leads Generated" },
  { value: "200%", label: "Average Growth Potential" },
];

export type SolutionTier = 1 | 2 | 3;

export type SolutionBrand = {
  key: string;
  name: string;
  tagline: string;
  features: string[];
  icon: typeof Megaphone;
  tier: SolutionTier;
  color: string;
  bg: string;
  ring: string;
};

export const SOLUTION_BRANDS: SolutionBrand[] = [
  {
    key: "zentroads",
    name: "ZentroADS™️",
    tagline: "Digital Growth Platform",
    features: ["Meta Ads", "Google Ads", "SEO", "Content Marketing", "Performance Campaigns"],
    icon: Megaphone,
    tier: 1,
    color: "text-rose-500",
    bg: "bg-rose-500/10",
    ring: "ring-rose-500/30",
  },
  {
    key: "zentrobot",
    name: "ZentroBOT™️",
    tagline: "WhatsApp Automation",
    features: ["WhatsApp API", "Lead Capture", "Chatbot", "Customer Support"],
    icon: MessageCircle,
    tier: 1,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
    ring: "ring-emerald-500/30",
  },
  {
    key: "zentroflow",
    name: "ZentroFLOW™️",
    tagline: "Lead Management Platform",
    features: ["Lead Lifecycle", "Lead Scoring", "Automation", "Customer Engagement"],
    icon: Workflow,
    tier: 1,
    color: "text-orange-500",
    bg: "bg-orange-500/10",
    ring: "ring-orange-500/30",
  },
  {
    key: "zentroos",
    name: "ZentroOS™️",
    tagline: "Business Management Platform",
    features: ["ERP", "CRM", "DMS", "HRMS", "Inventory", "Accounts"],
    icon: LayoutDashboard,
    tier: 2,
    color: "text-slate-700",
    bg: "bg-slate-500/10",
    ring: "ring-slate-500/30",
  },
  {
    key: "zentrodial",
    name: "ZentroDIAL™️",
    tagline: "Communication Platform",
    features: ["IVR", "Autodialer", "Voice Broadcasting", "Lead Calling"],
    icon: PhoneCall,
    tier: 2,
    color: "text-sky-500",
    bg: "bg-sky-500/10",
    ring: "ring-sky-500/30",
  },
  {
    key: "zentrosight",
    name: "ZentroSIGHT™️",
    tagline: "Business Intelligence",
    features: ["Reports", "Dashboards", "KPI Monitoring", "Analytics"],
    icon: BarChart3,
    tier: 2,
    color: "text-blue-600",
    bg: "bg-blue-500/10",
    ring: "ring-blue-500/30",
  },
  {
    key: "zentrotrack",
    name: "ZentroTRACK™️",
    tagline: "Workforce Monitoring",
    features: ["Sales Tracking", "Attendance", "Geo-Fencing", "Productivity Monitoring"],
    icon: MapPin,
    tier: 2,
    color: "text-violet-500",
    bg: "bg-violet-500/10",
    ring: "ring-violet-500/30",
  },
  {
    key: "zentrodeal",
    name: "ZentroDEAL™️",
    tagline: "Marketplace Ecosystem",
    features: ["Vehicles", "Equipment", "Business Listings", "Lead Exchange"],
    icon: ShoppingCart,
    tier: 3,
    color: "text-green-600",
    bg: "bg-green-500/10",
    ring: "ring-green-500/30",
  },
  {
    key: "zentrosure",
    name: "ZentroSURE™️",
    tagline: "Inspection & Verification",
    features: ["Vehicle Inspection", "Asset Verification", "Certification", "Audit Services"],
    icon: ShieldCheck,
    tier: 3,
    color: "text-amber-500",
    bg: "bg-amber-500/10",
    ring: "ring-amber-500/30",
  },
];

export const TIER_LABELS: Record<SolutionTier, string> = {
  1: "Revenue Drivers",
  2: "Enterprise Solutions",
  3: "Specialized Platforms",
};

export const INDUSTRIES = [
  { icon: "🚗", name: "Automotive" },
  { icon: "🏗", name: "Construction Equipment" },
  { icon: "🏭", name: "Manufacturing" },
  { icon: "🛍", name: "Retail" },
  { icon: "🎓", name: "Education" },
  { icon: "🏥", name: "Healthcare" },
  { icon: "🏢", name: "Real Estate" },
  { icon: "🏦", name: "Financial Services" },
  { icon: "🚛", name: "Logistics" },
  { icon: "🏛", name: "Government & NGOs" },
];

export const CONSULTING_SERVICES = [
  "Business Transformation",
  "Market Expansion",
  "Revenue Growth Strategy",
  "Dealer Development",
  "Franchise Development",
  "Process Optimization",
  "Digital Transformation Roadmap",
];

export const NETWORK_SERVICES = [
  "Market Mapping",
  "Territory Evaluation",
  "Dealer Recruitment",
  "Distributor Appointment",
  "Franchise Development",
  "Channel Audits",
  "Network Performance Monitoring",
];

export const CASE_STUDIES = [
  { title: "Automotive Dealer Digital Transformation", tags: ["Website", "CRM", "WhatsApp", "Ads"] },
  { title: "Dealer Network Expansion", tags: ["36 Dealer Target Program"] },
  { title: "Lead Management Platform", tags: ["AI Driven Lead Lifecycle"] },
  { title: "Test Drive Management System", tags: ["EV Dealership Automation"] },
  { title: "Virtual Showroom Platform", tags: ["Digital Vehicle Selling Ecosystem"] },
];

export const TESTIMONIALS = [
  {
    quote: "We improved our lead engagement and conversion process significantly through Zentroverse solutions.",
    name: "Rajesh Kumar",
    company: "Multi-brand Automotive Dealer",
    rating: 5,
    videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  },
  {
    quote: "Their network expansion expertise helped us onboard dealers faster across new territories.",
    name: "Amit Sharma",
    company: "Regional OEM Head",
    rating: 5,
    videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  },
  {
    quote: "From CRM to WhatsApp automation — everything works as one integrated growth system.",
    name: "Priya Menon",
    company: "Fleet & Logistics Operator",
    rating: 5,
    videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  },
];

export const GALLERY_CATEGORIES = [
  "Corporate Events",
  "Product Launches",
  "Training Programs",
  "Dealer Meets",
  "Digital Campaigns",
  "Field Activities",
  "Network Expansion",
  "CSR Activities",
];

export const PROCESS_STEPS = [
  { step: "Discover", desc: "Understand Business" },
  { step: "Analyze", desc: "Identify Gaps" },
  { step: "Strategize", desc: "Build Roadmap" },
  { step: "Implement", desc: "Deploy Solutions" },
  { step: "Optimize", desc: "Continuous Improvement" },
  { step: "Scale", desc: "Achieve Growth" },
];

export const BLOG_CATEGORIES = [
  "Digital Marketing",
  "Automation",
  "AI",
  "Business Growth",
  "Automotive Industry",
  "Dealer Development",
  "Network Expansion",
];

export const BLOG_POSTS = [
  { title: "How AI-Powered Lead Management Transforms Dealer Sales", category: "Automation", date: "Mar 2026" },
  { title: "Building a WhatsApp-First Customer Engagement Strategy", category: "Digital Marketing", date: "Feb 2026" },
  { title: "Dealer Network Expansion: A Step-by-Step Playbook", category: "Network Expansion", date: "Jan 2026" },
];

export const CLIENT_LOGOS = [
  "Tata Motors Projects",
  "Bajaj Dealers",
  "VinFast",
  "ZFORCE",
  "Automotive Clients",
  "MSMEs",
];

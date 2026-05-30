import type { LucideIcon } from "lucide-react";
import {
  Rss,
  Mouse,
  Bot,
  CircleDollarSign,
  ClipboardList,
  Link2,
  BadgeCheck,
  ShoppingCart,
  Phone,
  MapPinned,
  GitBranch,
  Car,
  FileBarChart,
  Webhook,
  Sparkles,
  Building2,
  Landmark,
  Truck,
  HelpCircle,
  GraduationCap,
  PlayCircle,
  LayoutTemplate,
  Newspaper,
  Presentation,
  Plug,
  Database,
  Code2,
  Cloud,
} from "lucide-react";

export type AutomationNavCategory = "product" | "features" | "industries" | "resources" | "integrations";

export interface AutomationMenuItem {
  slug: string;
  title: string;
  subtitle: string;
  Icon: LucideIcon;
}

export const automationProductMenu: AutomationMenuItem[] = [
  { slug: "whatsapp-marketing", title: "WhatsApp Marketing", subtitle: "Broadcast, Automate & Grow", Icon: Rss },
  { slug: "ai-ads-manager", title: "AI Ads Manager", subtitle: "5X your Leads right away", Icon: Mouse },
  { slug: "whatsapp-chatbots", title: "WhatsApp Chatbots", subtitle: "Automate your messaging with AI", Icon: Bot },
  { slug: "ai-whatsapp-chatbot", title: "AI WhatsApp Chatbot", subtitle: "Automate everything with AI", Icon: Bot },
  { slug: "whatsapp-payments", title: "WhatsApp Payments", subtitle: "Collect Payments within WhatsApp", Icon: CircleDollarSign },
  { slug: "whatsapp-forms", title: "WhatsApp Forms", subtitle: "Native Forms within WhatsApp", Icon: ClipboardList },
  { slug: "whatsapp-link-qr", title: "WhatsApp Link & QR", subtitle: "Free WhatsApp Link & QR generator", Icon: Link2 },
  { slug: "whatsapp-blue-tick", title: "WhatsApp Blue Tick", subtitle: "Get a Verified Badge", Icon: BadgeCheck },
  { slug: "showroom-kit", title: "Showroom Kit", subtitle: "QR stand for your offline store", Icon: ShoppingCart },
];

export const automationFeaturesMenu: AutomationMenuItem[] = [
  { slug: "autodialer-voice", title: "Autodialer & voice", subtitle: "Preview dial, recordings & QA", Icon: Phone },
  { slug: "dristi-x", title: "Dristi X — field GPS", subtitle: "Visit proof & beat plans", Icon: MapPinned },
  { slug: "workflow-engine", title: "Workflow & drip", subtitle: "Branches, delays & experiments", Icon: GitBranch },
  { slug: "virtual-showroom", title: "Virtual showroom", subtitle: "Digital inventory & EMI tools", Icon: Car },
  { slug: "credit-workflow", title: "Credit & bureau PDFs", subtitle: "Experian / CIBIL in the deal flow", Icon: FileBarChart },
  { slug: "omnichannel-inbox", title: "Omnichannel inbox", subtitle: "Ads, web, SMS in one thread", Icon: Sparkles },
  { slug: "webhooks-api", title: "Webhooks & API", subtitle: "ERP, DWH & custom stacks", Icon: Webhook },
  { slug: "ai-gen2", title: "AI assist (Gen 2)", subtitle: "Scores, summaries & next-best-action", Icon: Sparkles },
];

export const automationIndustriesMenu: AutomationMenuItem[] = [
  { slug: "automotive", title: "Automotive & dealers", subtitle: "OEM programs & retail networks", Icon: Car },
  { slug: "bfsi", title: "BFSI & NBFC", subtitle: "Origination & collections", Icon: Landmark },
  { slug: "distribution", title: "Distribution & FMCG", subtitle: "Beat routes & modern trade", Icon: Truck },
  { slug: "enterprise", title: "Enterprise HQ", subtitle: "Multi-country rollouts", Icon: Building2 },
];

export const automationResourcesMenu: AutomationMenuItem[] = [
  { slug: "help-center", title: "Help Center", subtitle: "FAQs, How-to's & more", Icon: HelpCircle },
  { slug: "tutorials", title: "Tutorials", subtitle: "Learn how to use the platform", Icon: GraduationCap },
  { slug: "youtube", title: "Youtube", subtitle: "Tutorials, Podcasts, Events & more", Icon: PlayCircle },
  { slug: "template-library", title: "Template Library", subtitle: "Explore the right templates", Icon: LayoutTemplate },
  { slug: "blog", title: "Blog", subtitle: "Latest Updates & Stories", Icon: Newspaper },
  { slug: "developer-apis", title: "Developer APIs", subtitle: "Send Templates via API", Icon: Link2 },
  { slug: "case-studies", title: "Case Studies", subtitle: "Business Growth stories", Icon: Presentation },
];

export const automationIntegrationsMenu: AutomationMenuItem[] = [
  { slug: "erp", title: "ERP & inventory", subtitle: "SAP, Tally, custom ERP bridges", Icon: Database },
  { slug: "crm", title: "CRM sync", subtitle: "Salesforce, Zoho, HubSpot patterns", Icon: Cloud },
  { slug: "telephony", title: "Carriers & SBC", subtitle: "Bring your telco on Enterprise", Icon: Phone },
  { slug: "data-warehouse", title: "Analytics export", subtitle: "Snowflake, BigQuery, S3", Icon: Code2 },
  { slug: "ipaas", title: "iPaaS & Zapier-style", subtitle: "Event bridges & low-code", Icon: Plug },
];

const topicBodies: Record<string, string[]> = {
  "product/whatsapp-marketing": [
    "Plan, send and measure WhatsApp campaigns with template governance and audience segments tied to your CRM.",
    "Combine with AI Ads Manager so paid traffic lands in the same nurture flows your reps see in the inbox.",
  ],
  "product/ai-ads-manager": [
    "Connect Meta and Google assets to unified lead objects — no more exporting CSVs into mystery spreadsheets.",
    "Creative experiments roll forward with statistical readouts so media and rev ops agree on what to scale.",
  ],
  "product/whatsapp-chatbots": [
    "Design guided conversations with fallback to humans, full transcript history and CSW-aware replies.",
    "Reuse blocks across brands while keeping template namespaces isolated per legal entity.",
  ],
  "product/ai-whatsapp-chatbot": [
    "LLM-backed intents with retrieval over your product catalogue, policies and EMI rules — not generic small-talk.",
    "Guardrails include PII redaction, brand tone packs and escalation when confidence drops.",
  ],
  "product/whatsapp-payments": [
    "Collect intents, UPI and links inside WhatsApp where customers already trust the thread.",
    "Reconciliation hooks push settlement data to finance without manual screenshots.",
  ],
  "product/whatsapp-forms": [
    "Native forms reduce drop-off versus bouncing users to a web tab on mobile data.",
    "Field validation, OTP handshakes and partial saves keep long applications finishable.",
  ],
  "product/whatsapp-link-qr": [
    "Generate deep links and QR codes per campaign, dealer or store with analytics on scans and chats started.",
    "Ideal for offline retail, events and BTL — attribution finally matches footfall to pipeline.",
  ],
  "product/whatsapp-blue-tick": [
    "We guide Meta Business verification, display-name alignment and ongoing health checks so the badge sticks.",
    "Pairs with template strategy so you maximise throughput once verified.",
  ],
  "product/showroom-kit": [
    "QR stands, table tents and microsites that open WhatsApp or your virtual showroom with one tap.",
    "Dealer marketing gets reusable assets while HQ tracks which stores actually drive conversations.",
  ],
  "resources/help-center": [
    "Searchable answers for billing, templates, conversation windows and rollout checklists — written for operators, not only developers.",
    "Can’t find something? Open a thread with our solutions team from any article and we’ll extend the library.",
  ],
  "resources/tutorials": [
    "Step-by-step walkthroughs for admins, team leads and reps: from first WhatsApp connect to autodialer QA.",
    "New modules ship with companion tutorials so your enablement pack stays current without a slide deck rewrite.",
  ],
  "resources/youtube": [
    "Long-form demos, customer roundtables and launch recaps — subscribe so your field teams catch feature drops in their feed.",
    "We also publish event cut-downs and podcast clips when the written docs aren’t enough.",
  ],
  "resources/template-library": [
    "Curated WhatsApp template starters, nurture sequences and voice scripts you can clone and localise per brand.",
    "Each template notes Meta category, sample variables and recommended guardrails before you submit for approval.",
  ],
  "resources/blog": [
    "Product updates, growth playbooks and operator interviews — the narrative behind what ships in Generation 2.",
    "RSS and email digests available so leadership stays aligned without living inside the app.",
  ],
  "resources/developer-apis": [
    "REST and webhook contracts to trigger templates, sync leads and mirror events into your data lake with idempotency keys.",
    "Sandbox keys, OpenAPI specs and Postman collections ship with every Enterprise workspace.",
  ],
  "resources/case-studies": [
    "Before/after metrics from dealerships, NBFCs and distributor networks that consolidated onto Zentroverse automation.",
    "Ask for an industry-matched study during discovery — we’ll pair you with a reference CFO or RevOps lead.",
  ],
};

function defaultParagraphs(category: AutomationNavCategory, title: string): string[] {
  return [
    `${title} is part of the Zentroverse Generation 2 stack — designed to sit beside your existing CRM and ERP without another “rip and replace” project.`,
    "Tell us your volumes, regions and compliance needs — we’ll map the right tier, channel pass-throughs and rollout gates in one working session.",
  ];
}

export function getAutomationTopicCopy(
  category: AutomationNavCategory,
  slug: string,
  title: string,
): { title: string; paragraphs: string[] } {
  const key = `${category}/${slug}`;
  const paragraphs = topicBodies[key] ?? defaultParagraphs(category, title);
  return { title, paragraphs };
}

export function findMenuItem(category: AutomationNavCategory, slug: string): AutomationMenuItem | undefined {
  const map: Record<AutomationNavCategory, AutomationMenuItem[]> = {
    product: automationProductMenu,
    features: automationFeaturesMenu,
    industries: automationIndustriesMenu,
    resources: automationResourcesMenu,
    integrations: automationIntegrationsMenu,
  };
  return map[category]?.find((i) => i.slug === slug);
}

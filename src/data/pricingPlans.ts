export type PricingPlanId = "starter" | "growth" | "pro" | "enterprise";

export type PricingPlan = {
  id: PricingPlanId;
  name: string;
  price: string;
  period: string;
  /** Razorpay amount in paise (INR). `null` = custom pricing — no online checkout. */
  amountInPaise: number | null;
  blurb: string;
  cta: string;
  highlighted: boolean;
  features: string[];
};

export const pricingPlans: PricingPlan[] = [
  {
    id: "starter",
    name: "Starter",
    price: "₹4,999",
    period: "/month",
    amountInPaise: 499900,
    blurb: "WhatsApp bulk messaging for one team.",
    cta: "Get started",
    highlighted: false,
    features: [
      "WhatsApp bulk messaging",
      "Template campaigns & segments",
      "Shared inbox",
      "Up to 3 users",
      "Email support",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    price: "₹12,999",
    period: "/month",
    amountInPaise: 1299900,
    blurb: "Bulk messaging plus Meta ads integration.",
    cta: "Start trial",
    highlighted: false,
    features: [
      "Everything in Starter",
      "Meta ads lead sync",
      "Click-to-WhatsApp campaigns",
      "Campaign analytics",
      "Priority chat support",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: "₹24,999",
    period: "/month",
    amountInPaise: 2499900,
    blurb: "Full stack: bulk messaging, Meta ads & chatbot.",
    cta: "Talk to us",
    highlighted: true,
    features: [
      "Everything in Growth",
      "WhatsApp chatbot builder",
      "AI-assisted replies",
      "Human handoff & routing",
      "Dedicated success manager",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Custom",
    period: "",
    amountInPaise: null,
    blurb: "High volume, multi-brand & custom integrations.",
    cta: "Book architecture call",
    highlighted: false,
    features: [
      "Unlimited sends & seats",
      "Multi-brand workspaces",
      "Custom Meta & CRM integrations",
      "24×7 phone + Slack channel",
      "Solution engineering included",
    ],
  },
];

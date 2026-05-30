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
    blurb: "Single team getting serious about automation.",
    cta: "Get started",
    highlighted: false,
    features: [
      "WhatsApp Business API onboarding",
      "Up to 3 automation users",
      "1,000 outbound template messages / mo",
      "Shared inbox + basic bots",
      "Email support",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    price: "₹12,999",
    period: "/month",
    amountInPaise: 1299900,
    blurb: "Scaling outbound + field together.",
    cta: "Start trial",
    highlighted: false,
    features: [
      "Everything in Starter",
      "Autodialer seats (5) + call recordings",
      "Dristi X field tracking (10 reps)",
      "Workflow builder & drip sequences",
      "CRM sync + webhooks",
      "Priority chat support",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: "₹24,999",
    period: "/month",
    amountInPaise: 2499900,
    blurb: "Full Generation 2 suite for high-volume teams.",
    cta: "Talk to us",
    highlighted: true,
    features: [
      "Everything in Growth",
      "Unlimited WhatsApp flows & A/B tests",
      "Autodialer + IVR routing",
      "Virtual showroom module",
      "Credit report automation (Experian)",
      "Dedicated success manager",
      "99.5% uptime SLA",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Custom",
    period: "",
    amountInPaise: null,
    blurb: "Global rollouts, SSO & custom data residency.",
    cta: "Book architecture call",
    highlighted: false,
    features: [
      "Volume pricing & multi-brand",
      "Private VPC / on-prem options",
      "Custom ML & compliance packs",
      "24×7 phone + Slack channel",
      "Solution engineering days included",
    ],
  },
];

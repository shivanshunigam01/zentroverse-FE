/** Canonical production origin — www is preferred (301 from apex in vercel.json). */
export const CANONICAL_SITE_URL = "https://www.zentroverse.com";

/** Official business contact — use everywhere (footer, schema, CTA, CMS defaults). */
export const SITE_EMAIL = "digital@zentroverse.com";

/** Display format shown on the website */
export const SITE_PHONE_DISPLAY = "+91 97714 95587";

/** E.164 for tel: links and schema.org */
export const SITE_PHONE_E164 = "+919771495587";

/** WhatsApp wa.me digits (country code + number, no +) */
export const SITE_WHATSAPP_DIGITS = "919771495587";

export const SITE_ADDRESS_SINGLE_LINE =
  "2nd Floor, Bihar State Financial Corporation, Fraser Rd, Old Jakkanpur, Indira Nagar, Patna, Bihar 800001";

/** Footer / contact block (line breaks). */
export const SITE_ADDRESS_MULTILINE = `2nd Floor, Bihar State Financial Corporation
Fraser Rd, Old Jakkanpur, Indira Nagar
Patna, Bihar 800001, India`;

/** Long-form copy for maps, FAQs, and schema descriptions. */
export const SITE_ADDRESS_LONG =
  "Located on the 2nd floor of the Bihar State Financial Corporation building on Fraser Rd, Old Jakkanpur, Indira Nagar, Patna, Bihar 800001.";

export const SITE_HOURS_DISPLAY = "Monday through Saturday, 10:00 AM to 7:00 PM IST";

export const SITE_SOCIAL = {
  linkedin: "https://www.linkedin.com/company/zentroverseglobal/",
  instagram: "https://www.instagram.com/zentroverseglobal/",
  facebook: "https://www.facebook.com/zentroverseglobal/",
} as const;

export type SiteSocialPlatform = keyof typeof SITE_SOCIAL;

export const SITE_SOCIAL_CMS = [
  { platform: "linkedin" as const, url: SITE_SOCIAL.linkedin },
  { platform: "instagram" as const, url: SITE_SOCIAL.instagram },
  { platform: "twitter" as const, url: "" },
  { platform: "facebook" as const, url: SITE_SOCIAL.facebook },
  { platform: "youtube" as const, url: "" },
];

/** SameAs URLs for Organization / LocalBusiness JSON-LD */
export function siteSchemaSameAs(extra: string[] = []): string[] {
  const core = [SITE_SOCIAL.linkedin, SITE_SOCIAL.instagram, SITE_SOCIAL.facebook];
  return [...core, ...extra.filter(Boolean)];
}
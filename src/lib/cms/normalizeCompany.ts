import {
  SITE_ADDRESS_MULTILINE,
  SITE_EMAIL,
  SITE_PHONE_DISPLAY,
  SITE_SOCIAL,
  SITE_SOCIAL_CMS,
  SITE_WHATSAPP_DIGITS,
} from "@/config/site";
import type { CompanyProfile, SocialLink } from "./types";

const LEGACY_PHONE_DIGITS = new Set(["919973045587", "9973045587"]);

function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

const CANONICAL_SOCIAL: Record<string, string> = {
  linkedin: SITE_SOCIAL.linkedin,
  instagram: SITE_SOCIAL.instagram,
  facebook: SITE_SOCIAL.facebook,
};

function mergeSocial(links: SocialLink[] | undefined): SocialLink[] {
  const base = SITE_SOCIAL_CMS.map((s) => ({ ...s }));
  if (!links?.length) return base;

  const byPlatform = new Map(links.map((l) => [l.platform, l.url?.trim() ?? ""]));
  return base.map((slot) => {
    const fromApi = byPlatform.get(slot.platform)?.trim();
    if (fromApi) return { platform: slot.platform, url: fromApi };
    return { platform: slot.platform, url: slot.url || CANONICAL_SOCIAL[slot.platform] || "" };
  });
}

/** Ensures official contact + social profiles even when CMS/API fields are empty or outdated. */
export function normalizeCompanyProfile(company: CompanyProfile): CompanyProfile {
  const phoneDigits = digitsOnly(company.phone ?? "");
  const phone =
    !company.phone?.trim() || LEGACY_PHONE_DIGITS.has(phoneDigits)
      ? SITE_PHONE_DISPLAY
      : company.phone;

  const waDigits = digitsOnly(company.whatsappNumber ?? "");
  const whatsappNumber =
    !company.whatsappNumber?.trim() || LEGACY_PHONE_DIGITS.has(waDigits)
      ? SITE_WHATSAPP_DIGITS
      : company.whatsappNumber;

  return {
    ...company,
    email: company.email?.trim() || SITE_EMAIL,
    phone,
    whatsappNumber,
    address: company.address?.trim() ? company.address : SITE_ADDRESS_MULTILINE,
    website: company.website?.trim() || "https://www.zentroverse.com",
    social: mergeSocial(company.social),
  };
}
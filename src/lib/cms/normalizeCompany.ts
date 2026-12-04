import {
  SITE_ADDRESS_MULTILINE,
  SITE_EMAIL,
  SITE_HOURS_DISPLAY,
  SITE_PHONE_DISPLAY,
  SITE_SOCIAL,
  SITE_SOCIAL_CMS,
  SITE_WHATSAPP_DIGITS,
} from "@/config/site";
import type { CompanyProfile, SocialLink } from "./types";

const LEGACY_PHONE_DIGITS = new Set(["919973045587", "9973045587", "919999999999", "9999999999"]);

function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

/** Demo / CMS typos that must never show on the live site. */
export function isPlaceholderPhone(digits: string): boolean {
  if (!digits) return true;
  if (LEGACY_PHONE_DIGITS.has(digits)) return true;
  const national = digits.startsWith("91") && digits.length >= 12 ? digits.slice(2) : digits;
  if (national.length === 10 && /^9{10}$/.test(national)) return true;
  if (national.length >= 10 && /^(\d)\1+$/.test(national)) return true;
  return false;
}

const CANONICAL_SOCIAL: Record<string, string> = {
  linkedin: SITE_SOCIAL.linkedin,
  instagram: SITE_SOCIAL.instagram,
  facebook: SITE_SOCIAL.facebook,
};

/** Old CMS seed / admin typos — must not show on the live site. */
export function isLegacyAddress(address: string): boolean {
  const a = address.toLowerCase();
  if (!a.trim()) return true;
  if (a.includes("shyam yash") || a.includes("sheikhpura") || a.includes("phulwari")) return true;
  if (a.includes("b-block") || a.includes("b block")) return true;
  if (a.includes("800014") || /\b405\b/.test(a)) return true;
  return false;
}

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
    !company.phone?.trim() || isPlaceholderPhone(phoneDigits) ? SITE_PHONE_DISPLAY : company.phone;

  const waDigits = digitsOnly(company.whatsappNumber ?? "");
  const whatsappNumber =
    !company.whatsappNumber?.trim() || isPlaceholderPhone(waDigits) ? SITE_WHATSAPP_DIGITS : company.whatsappNumber;

  return {
    ...company,
    email: company.email?.trim() || SITE_EMAIL,
    phone,
    whatsappNumber,
    address:
      !company.address?.trim() || isLegacyAddress(company.address)
        ? SITE_ADDRESS_MULTILINE
        : company.address,
    hours: company.hours?.trim() || SITE_HOURS_DISPLAY,
    website: company.website?.trim() || "https://www.zentroverse.com",
    social: mergeSocial(company.social),
  };
}
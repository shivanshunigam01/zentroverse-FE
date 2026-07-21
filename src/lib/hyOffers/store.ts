import { DEMO_REFERRAL_CUSTOMERS } from "./demoSeed";
import type { BulkCampaignMeta, HyOfferCustomer, ReferralSubmission } from "./types";

const CUSTOMERS_KEY = "zv_hy_offers_customers";
const SUBMISSIONS_KEY = "zv_hy_offers_submissions";
const CAMPAIGN_KEY = "zv_hy_offers_campaign";

const REFERRER_OFFER = 1000;
const FRIEND_OFFER = 500;

function uid(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getCustomers(): HyOfferCustomer[] {
  return readJson<HyOfferCustomer[]>(CUSTOMERS_KEY, []);
}

export function setCustomers(customers: HyOfferCustomer[]) {
  writeJson(CUSTOMERS_KEY, customers);
}

export function clearCustomers() {
  localStorage.removeItem(CUSTOMERS_KEY);
  localStorage.removeItem(CAMPAIGN_KEY);
}

/** Ensures demo referral codes resolve even before Excel import (for shareable /r links). */
export function ensureCustomerInStore(code: string): HyOfferCustomer | undefined {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return undefined;

  const list = getCustomers();
  const existing = list.find((c) => c.referralCode.toUpperCase() === normalized);
  if (existing) return existing;

  const demo = DEMO_REFERRAL_CUSTOMERS.find((c) => c.referralCode.toUpperCase() === normalized);
  if (!demo) return undefined;

  setCustomers([...list, { ...demo }]);
  return demo;
}

export function getCustomerByCode(code: string): HyOfferCustomer | undefined {
  return ensureCustomerInStore(code);
}

export function updateCustomer(
  referralCode: string,
  patch: Partial<HyOfferCustomer>,
): HyOfferCustomer | undefined {
  const list = getCustomers();
  const idx = list.findIndex((c) => c.referralCode.toUpperCase() === referralCode.trim().toUpperCase());
  if (idx < 0) return undefined;
  list[idx] = { ...list[idx], ...patch };
  setCustomers(list);
  return list[idx];
}

export function markLinkClicked(referralCode: string) {
  const existing = getCustomerByCode(referralCode);
  if (!existing) return;
  if (existing.linkClicked) return;
  updateCustomer(referralCode, {
    linkClicked: true,
    clickedAt: new Date().toISOString(),
  });
}

export function getSubmissions(): ReferralSubmission[] {
  return readJson<ReferralSubmission[]>(SUBMISSIONS_KEY, []);
}

export function getSubmissionsForCode(referralCode: string): ReferralSubmission[] {
  const code = referralCode.trim().toUpperCase();
  return getSubmissions().filter((s) => s.referrerCode.toUpperCase() === code);
}

export function addReferralSubmission(input: {
  referrerCode: string;
  referrerName: string;
  referrerMobile: string;
  friendName: string;
  friendMobile: string;
  friendEmail?: string;
}): ReferralSubmission {
  const submission: ReferralSubmission = {
    id: uid("sub"),
    referrerCode: input.referrerCode,
    referrerName: input.referrerName,
    referrerMobile: input.referrerMobile,
    friendName: input.friendName.trim(),
    friendMobile: input.friendMobile.trim(),
    friendEmail: input.friendEmail?.trim() || undefined,
    referrerOffer: REFERRER_OFFER,
    friendOffer: FRIEND_OFFER,
    createdAt: new Date().toISOString(),
  };

  const all = getSubmissions();
  all.unshift(submission);
  writeJson(SUBMISSIONS_KEY, all);

  updateCustomer(input.referrerCode, {
    formSubmitted: true,
    submittedAt: submission.createdAt,
    linkClicked: true,
    clickedAt: getCustomerByCode(input.referrerCode)?.clickedAt ?? submission.createdAt,
  });

  return submission;
}

export function getCampaignMeta(): BulkCampaignMeta {
  return readJson<BulkCampaignMeta>(CAMPAIGN_KEY, {
    total: 0,
    queued: 0,
    delivered: 0,
    failed: 0,
  });
}

export function setCampaignMeta(meta: BulkCampaignMeta) {
  writeJson(CAMPAIGN_KEY, meta);
}

export const OFFER_AMOUNTS = {
  referrer: REFERRER_OFFER,
  friend: FRIEND_OFFER,
} as const;

/** Normalize messy Excel links like `www.https://zentroverse.com/pulsar/CODE` (also accepts legacy `/r/`). */
export function normalizeReferralLink(raw: string, referralCode: string): string {
  const code = referralCode.trim();
  if (!raw?.trim()) return `/pulsar/${code}`;

  let cleaned = raw.trim();
  cleaned = cleaned.replace(/^www\./i, "");
  if (!/^https?:\/\//i.test(cleaned)) {
    cleaned = `https://${cleaned}`;
  }

  try {
    const url = new URL(cleaned);
    const pathMatch = url.pathname.match(/\/(?:pulsar|r)\/([^/]+)/i);
    if (pathMatch?.[1]) {
      return `/pulsar/${pathMatch[1]}`;
    }
  } catch {
    /* fall through */
  }

  return `/pulsar/${code}`;
}

export function publicReferralPath(referralCode: string): string {
  return `/pulsar/${referralCode.trim()}`;
}

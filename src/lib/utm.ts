const STORAGE_KEY = "zv_utm_v1";

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;

export type UtmParams = Partial<Record<(typeof UTM_KEYS)[number], string>>;

export function captureUtmFromLocation(search: string) {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams(search);
  const next: UtmParams = {};
  for (const key of UTM_KEYS) {
    const v = params.get(key)?.trim();
    if (v) next[key] = v;
  }
  if (Object.keys(next).length === 0) return;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

export function getStoredUtm(): UtmParams {
  if (typeof window === "undefined") return {};
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as UtmParams;
  } catch {
    return {};
  }
}

export function formatUtmForLeadMessage(utm: UtmParams): string | null {
  const parts = UTM_KEYS.map((k) => (utm[k] ? `${k}=${utm[k]}` : null)).filter(Boolean);
  return parts.length ? `Attribution: ${parts.join(", ")}` : null;
}

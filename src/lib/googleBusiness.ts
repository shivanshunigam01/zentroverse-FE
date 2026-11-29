/** Verified Google Business Profile — https://maps.app.goo.gl/y6KdZPWyEvbJBhvN7 */
export const GOOGLE_BUSINESS_PROFILE_URL = "https://maps.app.goo.gl/y6KdZPWyEvbJBhvN7";

/** Public office — matches GBP / site NAP (Fraser Rd, Patna). */
export const GOOGLE_MAPS_BUSINESS_NAME = "Zentroverse Global Private Limited";

export const GOOGLE_MAPS_ADDRESS_LINE =
  "2nd Floor, Bihar State Financial Corporation, Fraser Rd, Old Jakkanpur, Indira Nagar, Patna, Bihar 800001";

/** NAP-aligned query for Maps search fallback. */
const MAPS_PLACE_QUERY = `${GOOGLE_MAPS_BUSINESS_NAME}, ${GOOGLE_MAPS_ADDRESS_LINE}`;

/** Pin for embed — Zentroverse Global on Fraser Rd (verified coordinates). */
export const GOOGLE_MAPS_GEO = {
  latitude: 25.612861130549707,
  longitude: 85.14148522883553,
} as const;

/** Share link from Google Business Profile (maps.app.goo.gl, g.page, or Maps place URL). */
export function getGoogleBusinessProfileUrl(preferred?: string): string | undefined {
  const url =
    preferred?.trim() ||
    import.meta.env.VITE_GOOGLE_BUSINESS_URL?.trim() ||
    GOOGLE_BUSINESS_PROFILE_URL;
  return url || undefined;
}

/** Public Maps link — prefers verified profile URL, else search-by-address. */
export function getGoogleMapsPlaceUrl(preferred?: string): string {
  const profile = getGoogleBusinessProfileUrl(preferred);
  if (profile) return profile;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAPS_PLACE_QUERY)}`;
}

/**
 * iframe embed with a labeled pin (business name on map).
 * Do not use goo.gl short links here — they do not render a place card in embeds.
 * Override with VITE_GOOGLE_MAPS_EMBED_URL (Share → Embed a map from your GBP).
 */
export function getGoogleMapsEmbedUrl(): string {
  const customEmbed = import.meta.env.VITE_GOOGLE_MAPS_EMBED_URL?.trim();
  if (customEmbed) return customEmbed;

  const { latitude, longitude } = GOOGLE_MAPS_GEO;
  const pinQuery = `${latitude},${longitude}(${GOOGLE_MAPS_BUSINESS_NAME})`;
  return `https://maps.google.com/maps?q=${encodeURIComponent(pinQuery)}&hl=en&z=17&output=embed`;
}

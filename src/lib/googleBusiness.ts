/** Verified Google Business Profile — https://maps.app.goo.gl/y6KdZPWyEvbJBhvN7 */
export const GOOGLE_BUSINESS_PROFILE_URL = "https://maps.app.goo.gl/y6KdZPWyEvbJBhvN7";

/** NAP-aligned query for Maps when a verified Business Profile URL is not set yet. */
const MAPS_PLACE_QUERY =
  "Zentroverse Global Private Limited, 2nd Floor, Bihar State Financial Corporation, Fraser Rd, Old Jakkanpur, Patna, Bihar 800001";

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

/** iframe embed for contact page (set VITE_GOOGLE_MAPS_EMBED_URL for exact pin from GBP). */
export function getGoogleMapsEmbedUrl(preferred?: string): string {
  const customEmbed = import.meta.env.VITE_GOOGLE_MAPS_EMBED_URL?.trim();
  if (customEmbed) return customEmbed;

  const profile = getGoogleBusinessProfileUrl(preferred);
  const q = profile ?? MAPS_PLACE_QUERY;
  return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed`;
}

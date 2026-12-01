/** Production tags (also in index.html). Override with VITE_* in Vercel if needed. */
export const GTM_CONTAINER_ID = "GTM-K3K5KZCL";
export const GA4_MEASUREMENT_ID = "G-XZMBXPVG9C";
export const META_PIXEL_ID = "1668103460882753";

export function getGa4MeasurementId(): string {
  const fromEnv = import.meta.env.VITE_GA4_ID?.trim();
  return fromEnv || GA4_MEASUREMENT_ID;
}

export function getMetaPixelId(): string {
  const fromEnv = import.meta.env.VITE_META_PIXEL_ID?.trim();
  return fromEnv || META_PIXEL_ID;
}

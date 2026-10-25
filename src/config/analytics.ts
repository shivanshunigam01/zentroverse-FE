/** Production tags (also in index.html). Override with VITE_* in Vercel if needed. */
export const GTM_CONTAINER_ID = "GTM-K3K5KZCL";
export const GA4_MEASUREMENT_ID = "G-XZMBXPVG9C";

export function getGa4MeasurementId(): string {
  const fromEnv = import.meta.env.VITE_GA4_ID?.trim();
  return fromEnv || GA4_MEASUREMENT_ID;
}

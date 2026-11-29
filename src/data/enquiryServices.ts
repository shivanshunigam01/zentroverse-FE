/** Public enquiry / quote service catalogue (aligned with sales offerings). */
export const ENQUIRY_SERVICES = [
  "Web Development",
  "ERP",
  "CRM",
  "Integration",
  "WMS",
  "Meta Ads",
  "Social Media Marketing",
  "SEO / AEO",
  "Channel Scouting",
  "Bulk Messaging Services",
  "Lead Automation",
] as const;

export type EnquiryService = (typeof ENQUIRY_SERVICES)[number];

export function formatEnquiryServices(services: string[]): string {
  return services.filter(Boolean).join(", ");
}

export function parseEnquiryServices(value: string | null | undefined): string[] {
  if (!value?.trim()) return [];
  return value.split(/,\s*/).map((s) => s.trim()).filter(Boolean);
}
import { trackEvent } from "@/lib/analytics";

type LeadConversionPayload = {
  form_type: string;
  product?: string;
  source?: string;
  value?: number;
};

/** Single conversion fire for ads — avoids duplicate Meta/GAds events from multiple trackEvent calls. */
export function trackLeadConversion(payload: LeadConversionPayload) {
  trackEvent("Lead Form Submitted", payload);

  const sendTo = import.meta.env.VITE_GOOGLE_ADS_SEND_TO as string | undefined;
  if (sendTo && typeof window.gtag === "function") {
    window.gtag("event", "conversion", {
      send_to: sendTo,
      value: payload.value ?? 1.0,
      currency: "INR",
      transaction_id: `${Date.now()}-${payload.form_type}`,
    });
  }
}

export function trackCallClick(source: string) {
  trackEvent("Call Button Click", { source });
}

export function trackWhatsAppClick(source: string) {
  trackEvent("WhatsApp Click", { source });
}

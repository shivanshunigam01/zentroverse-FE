import { apiUrl } from "@/config/api";
import { getSupabase, type LeadInsert } from "@/integrations/supabase/client";
import { formatUtmForLeadMessage, getStoredUtm } from "@/lib/utm";

function withAttribution(payload: LeadInsert): LeadInsert {
  const utm = getStoredUtm();
  const utmLine = formatUtmForLeadMessage(utm);
  const message = [payload.message, utmLine].filter(Boolean).join("\n\n") || null;
  const source =
    payload.source ??
    (utm.utm_source ? `campaign:${utm.utm_source}` : undefined) ??
    "website";
  return { ...payload, message, source };
}

export async function submitLead(payload: LeadInsert): Promise<{ ok: true } | { ok: false; message: string }> {
  const body = withAttribution(payload);
  // Primary: Node.js API (local file store — works without Supabase)
  try {
    const res = await fetch(apiUrl("/api/leads"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) return { ok: true };
    if (res.status !== 404 && res.status !== 503) {
      return { ok: false, message: data.error ?? "Could not submit enquiry." };
    }
  } catch {
    // API not running — try Supabase fallback below
  }

  // Fallback: Supabase direct insert (when configured)
  const supabase = getSupabase();
  if (!supabase) {
    console.info("[lead] No API or Supabase — logged locally:", payload);
    const devHint = import.meta.env.DEV
      ? " Start the API on port 8787 (Zentroverse-backend-final: npm run dev) and use http://localhost:8080 with npm run dev."
      : "";
    return {
      ok: false,
      message: `Lead service unavailable.${devHint} Or email digital@zentroverse.com.`,
    };
  }

  const { error } = await supabase.from("leads").insert({
    name: body.name,
    phone: body.phone,
    email: body.email,
    city: body.city ?? null,
    business_type: body.business_type ?? null,
    product_interest: body.product_interest ?? null,
    message: body.message ?? null,
    source: body.source ?? "website",
  });

  if (error) return { ok: false, message: error.message };
  return { ok: true };
}

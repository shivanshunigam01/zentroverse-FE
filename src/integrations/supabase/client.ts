import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);

let client: SupabaseClient<Database> | null = null;

/** Lazy Supabase client — returns null when env vars are not set (avoids startup crash). */
export function getSupabase(): SupabaseClient<Database> | null {
  if (!isSupabaseConfigured) return null;
  if (!client) {
    client = createClient<Database>(SUPABASE_URL!, SUPABASE_PUBLISHABLE_KEY!, {
      auth: {
        storage: localStorage,
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
  return client;
}

export type LeadInsert = {
  name: string;
  phone: string;
  email: string;
  city?: string | null;
  business_type?: string | null;
  product_interest?: string | null;
  message?: string | null;
  source?: string;
};

export async function submitLead(payload: LeadInsert): Promise<{ ok: true } | { ok: false; message: string }> {
  const supabase = getSupabase();
  if (!supabase) {
    console.info("[lead] Supabase not configured — logged locally:", payload);
    return { ok: true };
  }

  const { error } = await supabase.from("leads").insert({
    name: payload.name,
    phone: payload.phone,
    email: payload.email,
    city: payload.city ?? null,
    business_type: payload.business_type ?? null,
    product_interest: payload.product_interest ?? null,
    message: payload.message ?? null,
    source: payload.source ?? "website",
  });

  if (error) return { ok: false, message: error.message };
  return { ok: true };
}

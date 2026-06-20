import { ADMIN_TOKEN } from "./auth";

export type LeadStatus = "new" | "contacted" | "qualified" | "won" | "lost";

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string | null;
  business_type: string | null;
  product_interest: string | null;
  message: string | null;
  source: string | null;
  status: LeadStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

const PROJECT_ID = import.meta.env.VITE_SUPABASE_PROJECT_ID;
const BASE = `https://${PROJECT_ID}.functions.supabase.co/admin-leads`;

const call = async (path: string, init: RequestInit = {}) => {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "x-admin-token": ADMIN_TOKEN,
      ...(init.headers ?? {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
};

export const fetchLeads = async (): Promise<Lead[]> => {
  const d = await call("?action=list");
  return d.leads ?? [];
};

export const updateLead = async (id: string, patch: Partial<Pick<Lead, "status" | "admin_notes">>) => {
  const d = await call("?action=update", { method: "POST", body: JSON.stringify({ id, ...patch }) });
  return d.lead as Lead;
};

export const deleteLead = async (id: string) => {
  await call("?action=delete", { method: "POST", body: JSON.stringify({ id }) });
};

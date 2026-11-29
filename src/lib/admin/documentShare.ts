import { CANONICAL_SITE_URL, SITE_EMAIL } from "@/config/site";
import type { CompanySettings, Customer, DocBase } from "./types";
import { computeTotal } from "@/pages/admin/DocumentEditor";
import { digitsOnly } from "@/lib/siteContact";
import { getDocumentPdfBlob, type BuildArgs } from "./documentPdf";
import { sendCrmDocumentEmail } from "./crmApi";

export function buildDocumentShareText(
  kind: BuildArgs["kind"],
  doc: DocBase,
  customer: Customer,
  settings: CompanySettings,
): string {
  const lines = doc.items
    .filter((i) => i.description.trim())
    .map((i) => `• ${i.description.trim()} — ${i.qty} × ₹${i.rate.toLocaleString("en-IN")}`);
  const total = Math.round(computeTotal(doc));
  const label = kind === "QUOTATION" ? "Quotation" : kind === "INVOICE" ? "Tax Invoice" : "Receipt";
  return [
    `${settings.name || "Zentroverse Global Pvt. Ltd."}`,
    `${label}: ${doc.number || "Draft"}`,
    `Date: ${doc.date}`,
    doc.dueDate ? `Valid / due: ${doc.dueDate}` : "",
    "",
    `Dear ${customer.name || customer.company},`,
    "",
    "Please find the summary below. A detailed PDF is attached when sent from our system (or download from your email).",
    "",
    ...lines,
    "",
    `Grand total (incl. GST): ₹${total.toLocaleString("en-IN")}`,
    doc.notes?.trim() ? `\nNotes: ${doc.notes.trim()}` : "",
    "",
    `Regards,`,
    settings.name || "Zentroverse",
    settings.phone || "",
    settings.email || SITE_EMAIL,
    CANONICAL_SITE_URL,
  ]
    .filter(Boolean)
    .join("\n");
}

export function openWhatsAppDocumentShare(customer: Customer, message: string) {
  const phone = digitsOnly(customer.phone || "");
  const path = phone.length >= 10 ? phone : "";
  const url = path
    ? `https://wa.me/${path}?text=${encodeURIComponent(message)}`
    : `https://wa.me/?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

export function openEmailDocumentShare(customer: Customer, subject: string, body: string) {
  const to = customer.email?.trim() || "";
  const mailto = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.location.href = mailto;
}

/** Uses Web Share API with PDF when supported; otherwise WhatsApp/mail fallback via caller. */
export async function tryNativeSharePdf(args: BuildArgs, customer: Customer, settings: CompanySettings): Promise<boolean> {
  if (!navigator.share || !navigator.canShare) return false;
  try {
    const { blob, fileName } = await getDocumentPdfBlob(args);
    const file = new File([blob], fileName, { type: "application/pdf" });
    const shareData: ShareData = {
      title: `${args.kind} ${args.doc.number}`,
      text: buildDocumentShareText(args.kind, args.doc, customer, settings),
      files: [file],
    };
    if (!navigator.canShare(shareData)) return false;
    await navigator.share(shareData);
    return true;
  } catch {
    return false;
  }
}

/**
 * Future: POST /api/crm/documents/send-email when SMTP is configured on the backend.
 * Returns false so callers fall back to mailto today.
 */
export async function sendDocumentEmailViaApi(payload: {
  to: string;
  subject: string;
  body: string;
  kind: string;
  documentId: string;
}): Promise<{ ok: boolean; message?: string }> {
  try {
    await sendCrmDocumentEmail(payload);
    return { ok: true };
  } catch (e) {
    const msg = (e as Error).message || "";
    if (msg.includes("501") || msg.includes("smtp")) {
      return { ok: false, message: "SMTP not configured yet — using your email app." };
    }
    return { ok: false, message: msg || "Email send failed." };
  }
}
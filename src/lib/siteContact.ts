/** Website WhatsApp & phone — editable in Admin → Content CMS (stored in localStorage). */

const CMS_KEY = "zv_cms_content";
const ADMIN_SETTINGS_KEY = "zv_admin_settings";

export type SiteContact = {
  whatsappNumber: string;
  contactPhone: string;
  contactPhoneTel: string;
  whatsappMessage: string;
};

const DEFAULT_WA = (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined)?.trim() || "919999999999";
const DEFAULT_PHONE =
  (import.meta.env.VITE_CONTACT_PHONE as string | undefined)?.trim() || "+91 99999 99999";
const DEFAULT_WA_MSG = "Hi Zentroverse, I'd like to learn more about your business growth solutions.";

export const CONTACT_UPDATED_EVENT = "zv-contact-updated";

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

type CmsSlice = {
  whatsappNumber?: string;
  contactPhone?: string;
  whatsappMessage?: string;
};

type AdminSettingsSlice = { phone?: string };

function readCms(): CmsSlice {
  try {
    const raw = localStorage.getItem(CMS_KEY);
    return raw ? (JSON.parse(raw) as CmsSlice) : {};
  } catch {
    return {};
  }
}

function readAdminPhone(): string | undefined {
  try {
    const raw = localStorage.getItem(ADMIN_SETTINGS_KEY);
    if (!raw) return undefined;
    return (JSON.parse(raw) as AdminSettingsSlice).phone;
  } catch {
    return undefined;
  }
}

export function getSiteContact(): SiteContact {
  const cms = readCms();
  const adminPhone = readAdminPhone();

  const whatsappNumber = digitsOnly(cms.whatsappNumber || DEFAULT_WA);
  const contactPhone = cms.contactPhone?.trim() || adminPhone?.trim() || DEFAULT_PHONE;
  const whatsappMessage = cms.whatsappMessage?.trim() || DEFAULT_WA_MSG;

  return {
    whatsappNumber,
    contactPhone,
    contactPhoneTel: digitsOnly(contactPhone),
    whatsappMessage,
  };
}

export function whatsAppHref(contact: SiteContact): string {
  return `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(contact.whatsappMessage)}`;
}

export function telHref(contact: SiteContact): string {
  return `tel:+${contact.contactPhoneTel}`;
}

export function notifyContactUpdated(): void {
  window.dispatchEvent(new Event(CONTACT_UPDATED_EVENT));
}

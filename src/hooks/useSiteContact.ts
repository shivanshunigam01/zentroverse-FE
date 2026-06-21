import { useEffect, useState } from "react";
import { CONTACT_UPDATED_EVENT, getSiteContact, type SiteContact } from "@/lib/siteContact";

export function useSiteContact(): SiteContact {
  const [contact, setContact] = useState(getSiteContact);

  useEffect(() => {
    const refresh = () => setContact(getSiteContact());
    window.addEventListener("storage", refresh);
    window.addEventListener(CONTACT_UPDATED_EVENT, refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener(CONTACT_UPDATED_EVENT, refresh);
    };
  }, []);

  return contact;
}

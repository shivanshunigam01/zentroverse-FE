/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional. Example: `http://localhost:8787` or `https://api.yourdomain.com` (no trailing slash). */
  readonly VITE_API_BASE_URL?: string;
  /** Optional. Overrides default Google OAuth client id from `src/config/google.ts`. */
  readonly VITE_GOOGLE_CLIENT_ID?: string;
  readonly VITE_GTM_ID?: string;
  readonly VITE_GA4_ID?: string;
  readonly VITE_META_PIXEL_ID?: string;
  readonly VITE_GOOGLE_ADS_SEND_TO?: string;
  readonly VITE_CLARITY_ID?: string;
  readonly VITE_WHATSAPP_NUMBER?: string;
  readonly VITE_CONTACT_PHONE?: string;
  readonly VITE_LINKEDIN_PARTNER_ID?: string;
  /** PeopleFlow HR API base, e.g. `/api/v1` or `https://hr.zentroverse.com/api/v1`. */
  readonly VITE_HR_API_URL?: string;
  readonly VITE_HR_APP_URL?: string;
  readonly VITE_HR_ALLOW_REGISTER?: string;
  readonly VITE_GOOGLE_BUSINESS_URL?: string;
  readonly VITE_GOOGLE_MAPS_EMBED_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

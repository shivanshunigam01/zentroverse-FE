/** Curated Unsplash imagery (India / South Asia business context where possible). */

export function unsplashPhoto(
  photoId: string,
  options?: { w?: number; h?: number },
): string {
  const w = options?.w ?? 1200;
  const h = options?.h ? `&h=${options.h}` : "";
  return `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=${w}${h}&q=80`;
}

/** Shared marketing / hero images */
export const UNSPLASH = {
  indiaSkyline: unsplashPhoto("1596524430615-b46475dd0c66", { w: 1600 }),
  indiaMarket: unsplashPhoto("1582510001155-0886fd67d7d4", { w: 1600 }),
  patnaStreet: unsplashPhoto("1609137149816-0980b204e985", { w: 1600 }),
  teamWorkshop: unsplashPhoto("1521737604893-d14cc237f11d", { w: 1400 }),
  digitalGrowth: unsplashPhoto("1460925895917-afdab827c52f", { w: 1400 }),
  smallBusiness: unsplashPhoto("1441986300917-64674bd600d8", { w: 1200 }),
  automotive: unsplashPhoto("1494976388531-105105bad957", { w: 1200 }),
  evMobility: unsplashPhoto("1593941707882-94fdeb2118f7", { w: 1200 }),
  manufacturing: unsplashPhoto("1565793298595-6a879b1aabb2", { w: 1200 }),
  retail: unsplashPhoto("1555529669-2269763671c8", { w: 1200 }),
  education: unsplashPhoto("1523050854058-9df9a94bae62", { w: 1200 }),
  healthcare: unsplashPhoto("1576091160399-112ba8d25d1f", { w: 1200 }),
  logistics: unsplashPhoto("1586528116311-ad8dd3c8310d", { w: 1200 }),
  whatsappMobile: unsplashPhoto("1512941937669-90a1b58e7e9c", { w: 1200 }),
  laptopCafe: unsplashPhoto("1486312338219-ce68d2c6f44d", { w: 1200 }),
  biharLandscape: unsplashPhoto("1586864387943-ae87a5cc2593", { w: 1200 }),
  jharkhandNature: unsplashPhoto("1506905925346-21bda4d32df4", { w: 1200 }),
  consulting: unsplashPhoto("1556761175-5973dc0f32e7", { w: 1200 }),
  resourcesLibrary: unsplashPhoto("1507842217343-583bb7270f66", { w: 1600 }),
  blogInsights: unsplashPhoto("1454165804606-c3d57bc86b40", { w: 1200 }),
} as const;

export const INDUSTRY_UNSPLASH: Record<string, string> = {
  automotive: UNSPLASH.automotive,
  "ev-e-rickshaw": UNSPLASH.evMobility,
  manufacturing: UNSPLASH.manufacturing,
  retail: UNSPLASH.retail,
  education: UNSPLASH.education,
  healthcare: UNSPLASH.healthcare,
  msme: UNSPLASH.smallBusiness,
  franchise: UNSPLASH.consulting,
  distribution: UNSPLASH.logistics,
};

export const PRODUCT_UNSPLASH: Record<string, string> = {
  zentroads: UNSPLASH.digitalGrowth,
  zentrobot: UNSPLASH.whatsappMobile,
  zentroflow: UNSPLASH.teamWorkshop,
  zentroos: UNSPLASH.manufacturing,
  zentrodial: UNSPLASH.laptopCafe,
  zentrotrack: UNSPLASH.logistics,
  zentrosight: UNSPLASH.digitalGrowth,
  zentrodeal: UNSPLASH.retail,
  zentrosure: UNSPLASH.automotive,
};

export const LOCATION_UNSPLASH: Record<string, string> = {
  bihar: UNSPLASH.biharLandscape,
  jharkhand: UNSPLASH.jharkhandNature,
  patna: UNSPLASH.patnaStreet,
};

export const SERVICE_UNSPLASH: Record<string, string> = {
  "digital-marketing": UNSPLASH.digitalGrowth,
  "business-automation": UNSPLASH.teamWorkshop,
  "lead-management": UNSPLASH.laptopCafe,
  "whatsapp-ai": UNSPLASH.whatsappMobile,
  "business-consultancy": UNSPLASH.consulting,
  "network-expansion": UNSPLASH.logistics,
};

const WORK_CATEGORY_IMAGE: Record<string, string> = {
  Automobile: UNSPLASH.automotive,
  EV: UNSPLASH.evMobility,
  Corporate: UNSPLASH.indiaSkyline,
  Finance: UNSPLASH.digitalGrowth,
  Tools: UNSPLASH.laptopCafe,
  Travel: UNSPLASH.logistics,
  SaaS: UNSPLASH.teamWorkshop,
  Healthcare: UNSPLASH.healthcare,
  Insurance: UNSPLASH.consulting,
  Enterprise: UNSPLASH.indiaSkyline,
};

export function workImageForCategory(category: string): string {
  return WORK_CATEGORY_IMAGE[category] ?? UNSPLASH.teamWorkshop;
}

export const BLOG_COVER_IMAGES = [
  UNSPLASH.automotive,
  UNSPLASH.automotive,
  UNSPLASH.teamWorkshop,
  UNSPLASH.whatsappMobile,
  UNSPLASH.logistics,
  UNSPLASH.digitalGrowth,
  UNSPLASH.automotive,
  UNSPLASH.logistics,
  UNSPLASH.whatsappMobile,
  UNSPLASH.manufacturing,
  UNSPLASH.automotive,
] as const;
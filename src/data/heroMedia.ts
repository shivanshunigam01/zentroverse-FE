export type HeroVideoVariant = "desktop" | "mobile";

/** lg breakpoint — desktop hero at 1024px and above. */
export const HERO_VIDEO_DESKTOP_URL =
  "https://res.cloudinary.com/pg8p34eu/video/upload/v1796113037/3D_logo_loop_animation_1cd4ab8f.mp4";

export const HERO_VIDEO_DESKTOP_POSTER_URL =
  "https://res.cloudinary.com/pg8p34eu/video/upload/so_0,q_auto,f_jpg/v1796113037/3D_logo_loop_animation_1cd4ab8f.jpg";

export const HERO_VIDEO_MOBILE_URL =
  "https://res.cloudinary.com/pg8p34eu/video/upload/v1796114959/Zentroverse_3D_mobile_website_an__c4da62e6.mp4";

export const HERO_VIDEO_MOBILE_POSTER_URL =
  "https://res.cloudinary.com/pg8p34eu/video/upload/so_0,q_auto,f_jpg/v1796114959/Zentroverse_3D_mobile_website_an__c4da62e6.jpg";

/** @deprecated Use HERO_VIDEO_DESKTOP_URL */
export const HERO_VIDEO_URL = HERO_VIDEO_DESKTOP_URL;

/** @deprecated Use HERO_VIDEO_DESKTOP_POSTER_URL */
export const HERO_VIDEO_POSTER_URL = HERO_VIDEO_DESKTOP_POSTER_URL;

export function getHeroVideoMedia(variant: HeroVideoVariant) {
  return variant === "desktop"
    ? { url: HERO_VIDEO_DESKTOP_URL, poster: HERO_VIDEO_DESKTOP_POSTER_URL }
    : { url: HERO_VIDEO_MOBILE_URL, poster: HERO_VIDEO_MOBILE_POSTER_URL };
}
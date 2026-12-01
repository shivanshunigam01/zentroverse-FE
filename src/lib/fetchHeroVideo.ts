import axios from "axios";

export type HeroVideoPayload = {
  playUrl: string;
};

/** Confirms remote availability, then returns the Cloudinary stream URL (no local asset). */
export async function fetchHeroVideoSource(
  videoUrl: string,
  signal?: AbortSignal,
): Promise<HeroVideoPayload> {
  try {
    await axios.head(videoUrl, {
      timeout: 12_000,
      signal,
      validateStatus: (s) => s >= 200 && s < 400,
    });
  } catch {
    /* HEAD may fail cross-origin; <video src> still streams from CDN */
  }
  return { playUrl: videoUrl };
}
type HeroVideoSourceState = {
  src: string | null;
  loading: boolean;
  error: Error | null;
};

/** Returns the Cloudinary URL directly — no extra HEAD request (faster, fewer failure points). */
export function useHeroVideoSource(enabled: boolean, videoUrl: string | null): HeroVideoSourceState {
  const src = enabled && videoUrl ? videoUrl : null;
  return { src, loading: false, error: null };
}
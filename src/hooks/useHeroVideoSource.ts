import { useEffect, useState } from "react";
import { fetchHeroVideoSource } from "@/lib/fetchHeroVideo";

type HeroVideoSourceState = {
  src: string | null;
  loading: boolean;
  error: Error | null;
};

/**
 * Loads exactly one hero MP4 URL (aborts when disabled or when URL changes).
 */
export function useHeroVideoSource(enabled: boolean, videoUrl: string | null): HeroVideoSourceState {
  const [src, setSrc] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!enabled || !videoUrl) {
      setSrc(null);
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setSrc(null);
    setLoading(true);
    setError(null);

    fetchHeroVideoSource(videoUrl, controller.signal)
      .then(({ playUrl }) => {
        if (controller.signal.aborted) return;
        setSrc(playUrl);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const e = err instanceof Error ? err : new Error("Failed to load hero video");
        setError(e);
        setSrc(videoUrl);
        setLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [enabled, videoUrl]);

  return { src, loading, error };
}
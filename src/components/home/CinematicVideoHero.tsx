import { useCallback, useEffect, useRef, useState } from "react";
import { getHeroVideoMedia, type HeroVideoVariant } from "@/data/heroMedia";
import { useHeroVideoSource } from "@/hooks/useHeroVideoSource";
import { useMediaQuery, usePrefersReducedMotion } from "@/hooks/useMediaQuery";

type NativeVideoSize = {
  width: number;
  height: number;
  duration: number;
  aspect: number;
};

function applyHeroMetrics(
  section: HTMLElement | null,
  slotWidth: number,
  slotHeight: number,
  native: NativeVideoSize | null,
  variant: HeroVideoVariant,
) {
  if (!section) return;
  section.style.setProperty("--hero-slot-width", `${slotWidth.toFixed(2)}px`);
  section.style.setProperty("--hero-slot-height", `${slotHeight.toFixed(2)}px`);
  section.dataset.heroVariant = variant;
  if (native) {
    section.style.setProperty("--hero-video-native-w", String(native.width));
    section.style.setProperty("--hero-video-native-h", String(native.height));
    section.style.setProperty("--hero-video-aspect", String(native.aspect));
    section.style.setProperty("--hero-video-duration", String(native.duration));
    section.dataset.heroMeasured = `${Math.round(slotWidth)}×${Math.round(slotHeight)}`;
    section.dataset.heroNative = `${native.width}×${native.height}`;
  }
}

/**
 * Responsive cinematic hero — one video element; desktop or mobile source by viewport (≥1024px).
 */
export function CinematicVideoHero() {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const variant: HeroVideoVariant = isDesktop ? "desktop" : "mobile";
  const { url: mediaUrl, poster: posterUrl } = getHeroVideoMedia(variant);
  const reducedMotion = usePrefersReducedMotion();
  const { src: videoSrc, loading } = useHeroVideoSource(!reducedMotion, mediaUrl);
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [nativeSize, setNativeSize] = useState<NativeVideoSize | null>(null);

  useEffect(() => {
    setNativeSize(null);
    sectionRef.current?.style.removeProperty("aspect-ratio");
  }, [variant]);

  const measureSlot = useCallback(() => {
    const section = sectionRef.current;
    if (!section) return;
    const width = section.clientWidth;
    const v = videoRef.current;
    const slotHeight =
      v && v.videoWidth > 0 ? v.getBoundingClientRect().height : nativeSize ? width / nativeSize.aspect : 0;
    applyHeroMetrics(section, width, slotHeight, nativeSize, variant);
  }, [nativeSize, variant]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    measureSlot();
    const ro = new ResizeObserver(() => measureSlot());
    ro.observe(section);
    window.addEventListener("resize", measureSlot, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measureSlot);
    };
  }, [measureSlot, videoSrc, nativeSize, variant]);

  const onVideoMetadata = useCallback(() => {
    const v = videoRef.current;
    const section = sectionRef.current;
    if (!v || !section) return;
    const { videoWidth, videoHeight, duration } = v;
    if (videoWidth < 1 || videoHeight < 1) return;

    const native: NativeVideoSize = {
      width: videoWidth,
      height: videoHeight,
      duration: Number.isFinite(duration) ? duration : 0,
      aspect: videoWidth / videoHeight,
    };
    setNativeSize(native);
    section.style.aspectRatio = `${videoWidth} / ${videoHeight}`;
    measureSlot();
  }, [measureSlot]);

  useEffect(() => {
    if (reducedMotion || !videoSrc) return;
    const v = videoRef.current;
    if (!v) return;

    const play = () => {
      v.muted = true;
      v.defaultMuted = true;
      void v.play().catch(() => {});
    };

    play();
    v.addEventListener("loadeddata", play);

    const onVis = () => {
      if (document.visibilityState === "hidden") v.pause();
      else if (document.visibilityState === "visible") play();
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      v.removeEventListener("loadeddata", play);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [reducedMotion, videoSrc, variant]);

  useEffect(() => {
    const v = videoRef.current;
    const section = sectionRef.current;
    if (!v || !section || reducedMotion) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (document.visibilityState === "hidden") return;
        if (entry.isIntersecting) {
          v.muted = true;
          void v.play().catch(() => {});
        } else if (entry.boundingClientRect.top < -entry.boundingClientRect.height * 0.5) {
          v.pause();
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px 20% 0px" },
    );
    io.observe(section);
    return () => io.disconnect();
  }, [reducedMotion, videoSrc, variant]);

  const poster = (
    <img
      src={posterUrl}
      alt=""
      className="cinematic-hero__media"
      decoding="async"
      aria-busy={loading}
    />
  );

  const sectionStyle: React.CSSProperties | undefined = nativeSize
    ? { aspectRatio: `${nativeSize.width} / ${nativeSize.height}` }
    : undefined;

  return (
    <section
      ref={sectionRef}
      id="cinematic-hero"
      className="cinematic-hero"
      aria-label="Cinematic introduction"
      style={sectionStyle}
    >
      {reducedMotion ? (
        poster
      ) : videoSrc ? (
        <video
          key={variant}
          ref={videoRef}
          id="cinematic-hero-video"
          src={videoSrc}
          poster={posterUrl}
          autoPlay
          muted
          defaultMuted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          controls={false}
          aria-hidden
          onLoadedMetadata={onVideoMetadata}
        />
      ) : (
        poster
      )}
    </section>
  );
}
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useLocation } from "react-router-dom";

type HomeCinematicValue = {
  isHome: boolean;
  pastCinematicViewport: boolean;
};

const HomeCinematicContext = createContext<HomeCinematicValue>({
  isHome: false,
  pastCinematicViewport: true,
});

const SCROLL_REVEAL_PX = 72;

export function HomeCinematicProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const [pastCinematicViewport, setPastCinematicViewport] = useState(!isHome);

  const measure = useCallback(() => {
    if (!isHome) {
      setPastCinematicViewport(true);
      return;
    }
    const hero = document.getElementById("cinematic-hero");
    const heroHeight = hero?.offsetHeight ?? window.innerHeight;
    const threshold = Math.min(SCROLL_REVEAL_PX, heroHeight * 0.12);
    setPastCinematicViewport(window.scrollY > threshold);
  }, [isHome]);

  useEffect(() => {
    measure();
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
    };
  }, [isHome, measure]);

  const value = useMemo(
    () => ({ isHome, pastCinematicViewport }),
    [isHome, pastCinematicViewport],
  );

  return <HomeCinematicContext.Provider value={value}>{children}</HomeCinematicContext.Provider>;
}

export function useHomeCinematic() {
  return useContext(HomeCinematicContext);
}
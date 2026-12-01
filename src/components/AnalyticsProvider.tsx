import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { initAnalytics, trackEvent } from "@/lib/analytics";
import { getGa4MeasurementId } from "@/config/analytics";
import { captureUtmFromLocation } from "@/lib/utm";

/** Initializes GA4/GTM/Meta/Clarity and tracks SPA page views */
export const AnalyticsProvider = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const { pathname, search } = location;
  const isFirstPageView = useRef(true);

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    captureUtmFromLocation(search);
  }, [search]);

  useEffect(() => {
    if (typeof window.gtag === "function") {
      window.gtag("config", getGa4MeasurementId(), { page_path: pathname });
    }
    if (window.dataLayer) {
      window.dataLayer.push({ event: "page_view", page_path: pathname });
    }
    try {
      if (typeof window.fbq === "function") {
        if (isFirstPageView.current) {
          isFirstPageView.current = false;
        } else {
          window.fbq("track", "PageView");
        }
      }
    } catch {
      /* pixel unavailable */
    }
  }, [pathname]);

  return <>{children}</>;
};

export { trackEvent };

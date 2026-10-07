import { useEffect, useState } from "react";
import { fetchGoogleReviews, type GoogleReviewsResponse } from "@/lib/googleReviewsApi";
import { GOOGLE_BUSINESS_PROFILE_URL } from "@/lib/googleBusiness";

const EMPTY: GoogleReviewsResponse = {
  ok: true,
  configured: false,
  profileUrl: GOOGLE_BUSINESS_PROFILE_URL,
  rating: null,
  total: null,
  reviews: [],
};

export function useGoogleReviews() {
  const [data, setData] = useState<GoogleReviewsResponse>(EMPTY);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchGoogleReviews()
      .then((d) => {
        if (!cancelled) setData(d);
      })
      .catch(() => {
        if (!cancelled) setData(EMPTY);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { data, loading };
}

export type GoogleReviewItem = {
  author: string;
  text: string;
  rating: number;
  relativeTime: string;
  profilePhotoUrl: string | null;
};

export type GoogleReviewsResponse = {
  ok: boolean;
  configured: boolean;
  profileUrl: string;
  placeName?: string;
  rating: number | null;
  total: number | null;
  reviews: GoogleReviewItem[];
  error?: string;
};

/** Same-origin Vercel function in prod; Vite proxy → local API in dev. */
export function googleReviewsFetchUrl(): string {
  if (typeof window !== "undefined") {
    return `${window.location.origin}/api/google-reviews`;
  }
  return "/api/google-reviews";
}

export async function fetchGoogleReviews(): Promise<GoogleReviewsResponse> {
  const res = await fetch(googleReviewsFetchUrl());
  if (!res.ok) {
    throw new Error("Failed to load Google reviews");
  }
  return res.json() as Promise<GoogleReviewsResponse>;
}

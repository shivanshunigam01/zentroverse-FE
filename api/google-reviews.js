import { fetchGoogleReviewsData } from "../server/googleReviews.mjs";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const data = await fetchGoogleReviewsData({
      apiKey: process.env.GOOGLE_PLACES_API_KEY,
      placeId: process.env.GOOGLE_PLACE_ID,
    });
    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=600");
    return res.status(200).json(data);
  } catch (e) {
    console.error("[google-reviews]", e);
    return res.status(500).json({
      ok: false,
      configured: false,
      profileUrl: "https://maps.app.goo.gl/y6KdZPWyEvbJBhvN7",
      reviews: [],
      error: e?.message ?? "fetch_failed",
    });
  }
}

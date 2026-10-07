const PROFILE_URL = "https://maps.app.goo.gl/y6KdZPWyEvbJBhvN7";
const TEXT_QUERY =
  "Zentroverse Global Private Limited, Fraser Road, Patna, Bihar";

let cache = { expires: 0, payload: null };

/**
 * @param {{ apiKey?: string, placeId?: string }} opts
 */
export async function fetchGoogleReviewsData(opts) {
  const apiKey = opts.apiKey?.trim();
  const placeIdEnv = opts.placeId?.trim();

  if (!apiKey) {
    return {
      ok: true,
      configured: false,
      profileUrl: PROFILE_URL,
      rating: null,
      total: null,
      reviews: [],
    };
  }

  if (cache.payload && Date.now() < cache.expires) {
    return cache.payload;
  }

  let placeId = placeIdEnv;
  if (!placeId) {
    const findUrl = new URL("https://maps.googleapis.com/maps/api/place/findplacefromtext/json");
    findUrl.searchParams.set("input", TEXT_QUERY);
    findUrl.searchParams.set("inputtype", "textquery");
    findUrl.searchParams.set("fields", "place_id");
    findUrl.searchParams.set("key", apiKey);
    const findRes = await fetch(findUrl);
    const findJson = await findRes.json();
    placeId = findJson.candidates?.[0]?.place_id;
  }

  if (!placeId) {
    return {
      ok: true,
      configured: true,
      profileUrl: PROFILE_URL,
      rating: null,
      total: null,
      reviews: [],
      error: "place_not_found",
    };
  }

  const detailsUrl = new URL("https://maps.googleapis.com/maps/api/place/details/json");
  detailsUrl.searchParams.set("place_id", placeId);
  detailsUrl.searchParams.set(
    "fields",
    "rating,user_ratings_total,reviews,url,name",
  );
  detailsUrl.searchParams.set("key", apiKey);

  const detailsRes = await fetch(detailsUrl);
  const detailsJson = await detailsRes.json();
  const result = detailsJson.result;

  if (!result) {
    return {
      ok: true,
      configured: true,
      profileUrl: PROFILE_URL,
      rating: null,
      total: null,
      reviews: [],
      error: detailsJson.status ?? "details_failed",
    };
  }

  const reviews = (result.reviews ?? []).map((r) => ({
    author: r.author_name ?? "Google user",
    text: r.text ?? "",
    rating: r.rating ?? 5,
    relativeTime: r.relative_time_description ?? "",
    profilePhotoUrl: r.profile_photo_url ?? null,
  }));

  const payload = {
    ok: true,
    configured: true,
    profileUrl: result.url ?? PROFILE_URL,
    placeName: result.name ?? "Zentroverse",
    rating: result.rating ?? null,
    total: result.user_ratings_total ?? null,
    reviews,
  };

  cache = { expires: Date.now() + 60 * 60 * 1000, payload };
  return payload;
}

import { useState } from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { useGoogleReviews } from "@/hooks/useGoogleReviews";
import { getGoogleMapsPlaceUrl } from "@/lib/googleBusiness";
import { useCompanySection } from "@/hooks/useCmsSections";
import { GoogleStars, ratingHeadline } from "./GoogleStars";

const GoogleMark = () => (
  <span className="inline-flex items-center gap-1 text-xs font-semibold">
    <span className="text-[#4285F4]">G</span>
    <span className="text-[#EA4335]">o</span>
    <span className="text-[#FBBC05]">o</span>
    <span className="text-[#4285F4]">g</span>
    <span className="text-[#34A853]">l</span>
    <span className="text-[#EA4335]">e</span>
  </span>
);

export const FooterGoogleReviews = () => {
  const { company } = useCompanySection();
  const { data, loading } = useGoogleReviews();
  const [index, setIndex] = useState(0);
  const profileUrl = data.profileUrl || getGoogleMapsPlaceUrl(company.googleBusinessUrl);

  const reviews = data.reviews;
  const hasReviews = reviews.length > 0;
  const active = hasReviews ? reviews[index % reviews.length] : null;

  const prev = () => setIndex((i) => (i - 1 + reviews.length) % reviews.length);
  const next = () => setIndex((i) => (i + 1) % reviews.length);

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4 flex flex-col min-h-[280px]">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <div className="font-serif text-lg text-secondary-foreground leading-tight">
            {ratingHeadline(data.rating)}
          </div>
          {data.total != null && (
            <p className="text-xs text-secondary-foreground/60 mt-0.5">
              Based on {data.total} review{data.total === 1 ? "" : "s"}
            </p>
          )}
          {!data.total && !loading && (
            <p className="text-xs text-secondary-foreground/60 mt-0.5">
              Reviews on Google Business Profile
            </p>
          )}
        </div>
        <GoogleMark />
      </div>

      {data.rating != null && (
        <div className="flex items-center gap-2 mb-4">
          <GoogleStars rating={data.rating} />
          <span className="text-sm font-semibold text-secondary-foreground">{data.rating.toFixed(1)}</span>
        </div>
      )}

      <div className="flex-1 flex flex-col">
        {loading ? (
          <div className="flex-1 flex items-center justify-center text-secondary-foreground/50">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : hasReviews && active ? (
          <>
            <p className="text-sm text-secondary-foreground/80 leading-relaxed line-clamp-5 flex-1">
              {active.text}
            </p>
            <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-white/10">
              <div className="flex items-center gap-2 min-w-0">
                {active.profilePhotoUrl ? (
                  <img
                    src={active.profilePhotoUrl}
                    alt=""
                    className="h-8 w-8 rounded-full shrink-0"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-primary/30 flex items-center justify-center text-xs font-bold shrink-0">
                    {active.author.charAt(0)}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{active.author}</div>
                  <div className="text-[10px] text-secondary-foreground/50">{active.relativeTime}</div>
                </div>
              </div>
              {reviews.length > 1 && (
                <div className="flex gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={prev}
                    className="h-8 w-8 rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center"
                    aria-label="Previous review"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    className="h-8 w-8 rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center"
                    aria-label="Next review"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col justify-center text-sm text-secondary-foreground/70">
            <p className="mb-4">
              See ratings and reviews from customers on our verified Google Business Profile.
            </p>
            <a
              href={profileUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-lg bg-white text-gray-900 text-sm font-semibold px-4 py-2.5 hover:bg-white/90 w-fit"
            >
              View on Google
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

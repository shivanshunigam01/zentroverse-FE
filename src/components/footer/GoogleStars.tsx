import { Star } from "lucide-react";

type GoogleStarsProps = {
  rating: number;
  size?: "sm" | "md";
};

export const GoogleStars = ({ rating, size = "md" }: GoogleStarsProps) => {
  const iconClass = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";
  const full = Math.round(rating);

  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`${iconClass} ${i < full ? "fill-amber-400 text-amber-400" : "text-white/25"}`}
        />
      ))}
    </div>
  );
};

export function ratingHeadline(rating: number | null): string {
  if (rating == null) return "Google reviews";
  if (rating >= 4.8) return "Excellent rating";
  if (rating >= 4.3) return "Great rating";
  if (rating >= 3.8) return "Good rating";
  return "Google rating";
}

import { Star } from "lucide-react";

export function StarRating({
  rating,
  count,
  size = 14,
  verified = false,
}: {
  rating: number;
  count?: number;
  size?: number;
  /** Admin-verified professionals are shown as a full 5-star rating as a trust signal — this only affects display, never the stored rating data. */
  verified?: boolean;
}) {
  const displayRating = verified ? 5 : rating;
  return (
    <span className="inline-flex items-center gap-1">
      <span className="flex items-center">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            size={size}
            className={
              i < Math.round(displayRating)
                ? "fill-gold text-gold"
                : "fill-navy/10 text-navy/10"
            }
          />
        ))}
      </span>
      <span className="text-xs font-medium text-navy/60">
        {displayRating.toFixed(1)}
        {typeof count === "number" ? ` (${count})` : ""}
      </span>
    </span>
  );
}

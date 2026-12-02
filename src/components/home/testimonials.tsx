import { Star } from "lucide-react";
import type { PublicReview } from "@/server/site/settings";

export function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`size-4 ${n <= rating ? "fill-amber-400 text-amber-400" : "text-border"}`} aria-hidden />
      ))}
    </span>
  );
}

export function ReviewCards({ reviews }: { reviews: PublicReview[] }) {
  return (
    <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {reviews.map((r) => (
        <li key={r.id} className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-card">
          {r.rating && <Stars rating={r.rating} />}
          <blockquote className="mt-3 flex-1 text-sm leading-relaxed">“{r.body}”</blockquote>
          <p className="mt-4 text-sm font-semibold">{r.authorName}</p>
          {r.authorRole && <p className="text-xs text-muted-foreground">{r.authorRole}</p>}
        </li>
      ))}
    </ul>
  );
}

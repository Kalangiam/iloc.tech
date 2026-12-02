import type { Metadata } from "next";
import { ReviewForm } from "@/components/admin/review-form";
import { Stars } from "@/components/home/testimonials";
import { Button } from "@/components/ui/button";
import { requirePermission } from "@/server/auth/guards";
import { connectDb } from "@/server/db/connect";
import { CatalogItem } from "@/server/db/models/catalog-item";
import { Review } from "@/server/db/models/site";
import { deleteReview, updateReview } from "@/server/admin/site-actions";

export const metadata: Metadata = { title: "Reviews" };

export default async function ReviewsAdmin() {
  await requirePermission("reviews:manage");
  await connectDb();
  const [reviews, items] = await Promise.all([
    Review.find().sort({ createdAt: -1 }).limit(200).lean(),
    CatalogItem.find({ publishStatus: "published" }).select("kind slug title").sort({ title: 1 }).limit(300).lean(),
  ]);
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Reviews & testimonials</h1>
      <ReviewForm items={items.map((i) => ({ value: `${i.kind}:${i.slug}`, label: `${i.title} (${i.kind})` }))} />
      {reviews.length === 0 ? (
        <p className="text-sm text-muted-foreground">No reviews yet. Nothing is shown publicly until you add one.</p>
      ) : (
        <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
          {reviews.map((r) => {
            const id = String(r._id);
            return (
              <li key={id} className="flex flex-wrap items-start justify-between gap-4 p-4 text-sm">
                <div className="min-w-0 max-w-xl space-y-1">
                  <p className="font-medium">{r.authorName}{r.authorRole && <span className="font-normal text-muted-foreground"> · {r.authorRole}</span>}</p>
                  {r.rating && <Stars rating={r.rating} />}
                  <p className="text-muted-foreground">{r.body}</p>
                  <p className="text-xs text-muted-foreground">
                    {r.itemSlug ? `On ${r.itemKind}/${r.itemSlug}` : "General"} · {r.status}{r.showOnHome ? " · on homepage" : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1">
                  <form action={updateReview.bind(null, id, { status: r.status === "approved" ? "hidden" : "approved" })}><Button type="submit" variant="outline" size="sm">{r.status === "approved" ? "Hide" : "Approve"}</Button></form>
                  <form action={updateReview.bind(null, id, { showOnHome: !r.showOnHome })}><Button type="submit" variant="outline" size="sm">{r.showOnHome ? "Remove from home" : "Show on home"}</Button></form>
                  <form action={deleteReview.bind(null, id)}><Button type="submit" variant="ghost" size="sm">Delete</Button></form>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

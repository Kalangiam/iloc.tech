import type { Metadata } from "next";
import { CouponForm } from "@/components/admin/coupon-form";
import { Button } from "@/components/ui/button";
import { requirePermission } from "@/server/auth/guards";
import { connectDb } from "@/server/db/connect";
import { Coupon } from "@/server/db/models/site";
import { deleteCoupon, setCouponActive } from "@/server/admin/site-actions";
import { formatMinor } from "@/lib/money";

export const metadata: Metadata = { title: "Coupons" };
const date = (d?: Date | null) => (d ? d.toISOString().slice(0, 10) : "—");

export default async function CouponsAdmin() {
  await requirePermission("coupons:manage");
  await connectDb();
  const coupons = await Coupon.find().sort({ createdAt: -1 }).limit(200).lean();
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Coupons</h1>
        <p className="mt-1 text-sm text-muted-foreground">Coupons are validated again on the server at checkout (available with the payments phase).</p>
      </div>
      <CouponForm />
      {coupons.length === 0 ? (
        <p className="text-sm text-muted-foreground">No coupons yet.</p>
      ) : (
        <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
          {coupons.map((c) => {
            const id = String(c._id);
            return (
              <li key={id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                <div>
                  <p className="font-mono font-medium">{c.code} <span className="font-sans text-xs font-normal text-muted-foreground">{c.active ? "active" : "inactive"}</span></p>
                  <p className="text-muted-foreground">
                    {c.type === "percent" ? `${c.value}% off` : `${formatMinor(c.value, "INR")} off`}
                    {c.minOrderMinor ? ` · min ${formatMinor(c.minOrderMinor, "INR")}` : ""}
                    {c.maxDiscountMinor ? ` · max ${formatMinor(c.maxDiscountMinor, "INR")}` : ""}
                    {` · used ${c.usedCount}${c.usageLimit ? `/${c.usageLimit}` : ""} · ${date(c.startsAt)} → ${date(c.expiresAt)}`}
                  </p>
                </div>
                <div className="flex gap-1">
                  <form action={setCouponActive.bind(null, id, !c.active)}><Button type="submit" variant="outline" size="sm">{c.active ? "Deactivate" : "Activate"}</Button></form>
                  {c.usedCount === 0 && <form action={deleteCoupon.bind(null, id)}><Button type="submit" variant="ghost" size="sm">Delete</Button></form>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

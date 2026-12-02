import type { Metadata } from "next";
import { EmptySection } from "@/components/account/empty-section";
import { formatMinor } from "@/lib/money";
import { requireUser } from "@/server/auth/guards";
import { connectDb } from "@/server/db/connect";
import { Order } from "@/server/db/models/commerce";

export const metadata: Metadata = { title: "Orders" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const user = await requireUser("/account/orders");
  await connectDb();
  const orders = await Order.find({ userId: user.id, status: { $in: ["paid", "pending"] } }).sort({ createdAt: -1 }).limit(100).lean();
  if (!orders.length) return <EmptySection title="Orders" description="Your orders will appear here." cta={{ label: "Browse products", href: "/products" }} />;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Orders</h1>
      <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
        {orders.map((o) => (
          <li key={o.number} className="p-5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono font-medium">{o.number}</p>
              <p className="font-medium">{formatMinor(o.totalMinor, "INR")} · <span className={o.status === "paid" ? "text-success" : "text-muted-foreground"}>{o.status === "paid" ? "Paid" : "Awaiting payment"}</span></p>
            </div>
            <p className="mt-1 text-muted-foreground">{o.createdAt.toISOString().slice(0, 10)} · {o.lines.map((l) => l.title).join(", ")}{o.couponCode ? ` · coupon ${o.couponCode}` : ""}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

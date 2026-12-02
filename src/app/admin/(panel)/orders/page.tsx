import type { Metadata } from "next";
import { formatMinor } from "@/lib/money";
import { requirePermission } from "@/server/auth/guards";
import { connectDb } from "@/server/db/connect";
import { User } from "@/server/db/models/auth";
import { Order } from "@/server/db/models/commerce";

export const metadata: Metadata = { title: "Orders" };
export const dynamic = "force-dynamic";

export default async function OrdersAdmin() {
  await requirePermission("orders:read");
  await connectDb();
  const orders = await Order.find().sort({ createdAt: -1 }).limit(200).lean();
  const users = await User.find({ _id: { $in: orders.map((o) => o.userId) } }).select("email").lean();
  const email = new Map(users.map((u) => [String(u._id), u.email]));
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Orders</h1>
      {orders.length === 0 ? <p className="text-sm text-muted-foreground">No orders yet.</p> : (
        <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
          {orders.map((o) => (
            <li key={o.number} className="p-4 text-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <span className="font-mono font-medium">{o.number} <span className="font-sans font-normal text-muted-foreground">· {o.provider} · {o.status}</span></span>
                <span className="font-medium">{formatMinor(o.totalMinor, "INR")}</span>
              </div>
              <p className="text-muted-foreground">{email.get(String(o.userId)) ?? "unknown user"} · {o.createdAt.toISOString().slice(0, 16).replace("T", " ")} · {o.lines.map((l) => l.title).join(", ")}{o.couponCode ? ` · ${o.couponCode} (−${formatMinor(o.discountMinor ?? 0, "INR")})` : ""}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

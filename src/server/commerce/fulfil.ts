import "server-only";
import { connectDb } from "@/server/db/connect";
import { Coupon } from "@/server/db/models/site";
import { Entitlement, Order } from "@/server/db/models/commerce";
import { audit } from "@/server/security/audit";

export type PaidFacts = { provider: "stripe" | "razorpay"; providerRef: string; paymentId?: string; amountMinor: number; currency: string };

/**
 * The ONLY place access is granted. Called solely after a verified payment signal (webhook signature
 * or Razorpay callback signature). Idempotent: repeats are no-ops. Refuses if the paid amount/currency
 * does not match what we priced, so a tampered or partial payment never unlocks anything.
 */
export async function fulfilPaidOrder(f: PaidFacts): Promise<"fulfilled" | "already" | "mismatch" | "unknown"> {
  await connectDb();
  const order = await Order.findOne({ provider: f.provider, providerRef: f.providerRef });
  if (!order) return "unknown";
  if (order.status === "paid") return "already";
  if (f.amountMinor !== order.totalMinor || f.currency.toUpperCase() !== order.currency) {
    await audit({ action: "payment.mismatch", targetType: "order", targetId: String(order._id), meta: { expected: order.totalMinor, got: f.amountMinor, currency: f.currency } });
    return "mismatch";
  }
  // Atomic transition: only one concurrent caller wins.
  const won = await Order.findOneAndUpdate(
    { _id: order._id, status: { $ne: "paid" } },
    { status: "paid", paidAt: new Date(), providerPaymentId: f.paymentId },
    { returnDocument: "after" },
  );
  if (!won) return "already";
  for (const l of won.lines) {
    await Entitlement.updateOne(
      { userId: won.userId, itemId: l.itemId },
      { $setOnInsert: { userId: won.userId, itemId: l.itemId, kind: l.kind, slug: l.slug, title: l.title, orderId: won._id, status: "active" } },
      { upsert: true },
    );
  }
  if (won.couponCode) await Coupon.updateOne({ code: won.couponCode }, { $inc: { usedCount: 1 } });
  await audit({ action: "order.paid", actorId: String(won.userId), targetType: "order", targetId: String(won._id), meta: { number: won.number, provider: f.provider } });
  return "fulfilled";
}

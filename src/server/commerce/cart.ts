import "server-only";
import { connectDb } from "@/server/db/connect";
import { CatalogItem } from "@/server/db/models/catalog-item";
import { Cart, Entitlement } from "@/server/db/models/commerce";
import { Coupon } from "@/server/db/models/site";
import { computeTotals, type Totals } from "./totals";

export type CartLine = { itemId: string; kind: "product" | "agent" | "course"; slug: string; title: string; planName: string; unitMinor: number };
export type CartView = { lines: CartLine[]; removed: string[]; couponCode: string | null; totals: Totals; couponMessage: string | null };

const couponMessages: Record<string, string> = {
  inactive: "This coupon is not active.", not_started: "This coupon is not valid yet.", expired: "This coupon has expired.",
  used_up: "This coupon has reached its usage limit.", min_order: "Your order is below this coupon's minimum.", invalid_subtotal: "Nothing to discount.",
};

/**
 * Re-derives everything from the catalogue on every call: the cart stores only (item, plan name).
 * An item is purchasable online only if it is published, not sample content, live, and has a
 * one-off INR price (recurring billing is not offered online yet).
 */
export async function resolveCart(userId: string): Promise<CartView> {
  await connectDb();
  const cart = await Cart.findOne({ userId }).lean();
  const empty: CartView = { lines: [], removed: [], couponCode: null, totals: computeTotals([]), couponMessage: null };
  if (!cart || !cart.items.length) return empty;

  const [items, owned] = await Promise.all([
    CatalogItem.find({ _id: { $in: cart.items.map((i) => i.itemId) }, publishStatus: "published", sample: { $ne: true }, status: { $in: ["available", "beta"] } }).lean(),
    Entitlement.find({ userId, status: "active" }).select("itemId").lean(),
  ]);
  const ownedSet = new Set(owned.map((o) => String(o.itemId)));
  const lines: CartLine[] = [];
  const removed: string[] = [];
  for (const ci of cart.items) {
    const it = items.find((x) => String(x._id) === String(ci.itemId));
    const plan = it?.plans.find((p) => p.name === ci.planName);
    const price = plan?.prices.find((p) => p.currency === "INR" && !p.interval);
    const unit = price ? (price.discountedMinor ?? price.amountMinor) : 0;
    if (!it || !plan || unit <= 0 || ownedSet.has(String(it._id))) { removed.push(it?.title ?? "An item"); continue; }
    lines.push({ itemId: String(it._id), kind: it.kind, slug: it.slug, title: it.title, planName: plan.name, unitMinor: unit });
  }

  let couponMessage: string | null = null;
  const coupon = cart.couponCode ? await Coupon.findOne({ code: cart.couponCode }).lean() : null;
  if (cart.couponCode && !coupon) couponMessage = "This coupon does not exist.";
  const totals = computeTotals(lines.map((l) => l.unitMinor), coupon);
  if (totals.coupon && !totals.coupon.ok) couponMessage = couponMessages[totals.coupon.reason];
  return { lines, removed, couponCode: cart.couponCode ?? null, totals, couponMessage };
}

export async function cartCount(userId: string): Promise<number> {
  await connectDb();
  return (await Cart.findOne({ userId }).select("items").lean())?.items.length ?? 0;
}

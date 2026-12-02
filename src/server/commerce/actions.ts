"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { connectDb } from "@/server/db/connect";
import { CatalogItem } from "@/server/db/models/catalog-item";
import { Cart, Entitlement, Order } from "@/server/db/models/commerce";
import { Coupon } from "@/server/db/models/site";
import { requireUser, safeNext } from "@/server/auth/guards";
import { clientIpHash, rateLimit } from "@/server/security/rate-limit";
import { audit } from "@/server/security/audit";
import { resolveCart } from "./cart";
import { createRazorpayOrder, createStripeCheckout, enabledProviders, providerConfig, type CheckoutInit, type ProviderId } from "./providers";
import { fulfilPaidOrder } from "./fulfil";
import { verifyRazorpayPayment } from "./signatures";
import type { ActionState } from "@/lib/validation/auth";

const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

/** Add (or replace the plan of) an item. Signed-in users only, so carts are always server-side and tied to an account. */
export async function addToCart(form: FormData): Promise<void> {
  const next = safeNext(str(form, "next"), "/products");
  const user = await requireUser(next);
  const itemId = str(form, "itemId");
  const planName = str(form, "planName");
  if (!/^[a-f0-9]{24}$/.test(itemId)) redirect(next);
  await connectDb();
  const it = await CatalogItem.findOne({ _id: itemId, publishStatus: "published", sample: { $ne: true }, status: { $in: ["available", "beta"] } }).lean();
  const plan = it?.plans.find((p) => p.name === planName);
  const price = plan?.prices.find((p) => p.currency === "INR" && !p.interval);
  if (!it || !plan || !price) redirect(next);
  if (await Entitlement.exists({ userId: user.id, itemId, status: "active" })) redirect("/account/purchases");
  await Cart.updateOne({ userId: user.id }, { $pull: { items: { itemId: it._id } } }, { upsert: true });
  await Cart.updateOne({ userId: user.id }, { $push: { items: { itemId: it._id, planName: plan.name } } });
  revalidatePath("/cart");
  redirect("/cart");
}

export async function removeFromCart(itemId: string): Promise<void> {
  const user = await requireUser("/cart");
  if (!/^[a-f0-9]{24}$/.test(itemId)) return;
  await connectDb();
  await Cart.updateOne({ userId: user.id }, { $pull: { items: { itemId } } });
  revalidatePath("/cart");
}

export async function applyCoupon(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser("/cart");
  const code = str(form, "code").toUpperCase();
  if (!/^[A-Z0-9_-]{3,32}$/.test(code)) return { ok: false, message: "Enter a valid coupon code." };
  if (!(await rateLimit(`coupon:${user.id}`, 15, 10 * 60_000)).allowed) return { ok: false, message: "Too many attempts. Try again later." };
  await connectDb();
  if (!(await Coupon.exists({ code }))) return { ok: false, message: "This coupon does not exist." };
  await Cart.updateOne({ userId: user.id }, { couponCode: code }, { upsert: true });
  revalidatePath("/cart");
  return { ok: true, message: "Coupon applied." };
}

export async function removeCoupon(): Promise<void> {
  const user = await requireUser("/cart");
  await connectDb();
  await Cart.updateOne({ userId: user.id }, { $unset: { couponCode: 1 } });
  revalidatePath("/cart");
}

const orderNumber = () => `ILOC-${Date.now().toString(36).toUpperCase()}${randomBytes(2).toString("hex").toUpperCase()}`;

export type CheckoutResult = { ok: false; message: string } | { ok: true; init: Extract<CheckoutInit, { provider: "razorpay" }>; orderNumber: string; orderId: string; email: string; name: string };

/**
 * Creates a pending order priced entirely on the server from the catalogue (the client sends only the
 * provider choice), then starts payment. Access is NOT granted here: only verified payment grants it.
 * Stripe redirects to its hosted page; Razorpay returns params for its checkout widget.
 */
export async function startCheckout(provider: ProviderId): Promise<CheckoutResult> {
  const user = await requireUser("/cart");
  if (!enabledProviders().includes(provider)) return { ok: false, message: "This payment method is not available." };
  if (!user.emailVerified) return { ok: false, message: "Please verify your email address before paying (see your account page)." };
  const ip = await clientIpHash();
  if (!(await rateLimit(`checkout:${user.id}`, 10, 10 * 60_000)).allowed || !(await rateLimit(`checkout-ip:${ip}`, 30, 10 * 60_000)).allowed)
    return { ok: false, message: "Too many attempts. Please try again in a few minutes." };

  const cart = await resolveCart(user.id);
  if (!cart.lines.length) return { ok: false, message: "Your cart is empty." };
  if (cart.totals.totalMinor < 100) return { ok: false, message: "Orders under ₹1 cannot be paid online." };

  await connectDb();
  const order = await Order.create({
    number: orderNumber(), userId: user.id, provider, providerRef: `pending-${randomBytes(8).toString("hex")}`,
    lines: cart.lines.map((l) => ({ itemId: l.itemId, kind: l.kind, slug: l.slug, title: l.title, planName: l.planName, unitMinor: l.unitMinor })),
    subtotalMinor: cart.totals.subtotalMinor, discountMinor: cart.totals.discountMinor, totalMinor: cart.totals.totalMinor,
    couponCode: cart.totals.discountMinor > 0 ? cart.couponCode ?? undefined : undefined,
  });
  const o = { id: String(order._id), number: order.number, totalMinor: order.totalMinor, email: user.email };
  let init: CheckoutInit;
  try {
    init = provider === "stripe" ? await createStripeCheckout(o, siteUrl()) : await createRazorpayOrder(o);
    order.providerRef = init.ref;
    await order.save();
  } catch {
    await Order.updateOne({ _id: order._id }, { status: "failed" });
    return { ok: false, message: "We could not start the payment. Please try again." };
  }
  await audit({ action: "order.created", actorId: user.id, targetType: "order", targetId: o.id, meta: { number: o.number, provider, totalMinor: o.totalMinor } });
  if (init.provider === "stripe") redirect(init.redirectUrl);
  return { ok: true, init, orderNumber: order.number, orderId: o.id, email: user.email, name: user.name };
}

/**
 * Razorpay checkout callback. The signature proves the payment belongs to our order; amount/currency
 * are checked against our own order record in fulfilPaidOrder. The webhook is the backup path.
 */
export async function confirmRazorpay(input: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }): Promise<{ ok: boolean; orderNumber?: string }> {
  const user = await requireUser("/cart");
  const { keySecret } = providerConfig.razorpay();
  if (!verifyRazorpayPayment(String(input.razorpay_order_id), String(input.razorpay_payment_id), String(input.razorpay_signature), keySecret)) return { ok: false };
  await connectDb();
  const order = await Order.findOne({ provider: "razorpay", providerRef: String(input.razorpay_order_id), userId: user.id });
  if (!order) return { ok: false };
  // Amount comes from our order record, which Razorpay created the order from; a signed callback proves capture of that order.
  await fulfilPaidOrder({ provider: "razorpay", providerRef: order.providerRef, paymentId: String(input.razorpay_payment_id), amountMinor: order.totalMinor, currency: order.currency });
  revalidatePath("/account", "layout");
  return { ok: true, orderNumber: order.number };
}

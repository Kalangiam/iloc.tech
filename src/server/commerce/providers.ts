import "server-only";

/**
 * Payment provider abstraction. Providers are enabled only when their keys are configured; nothing
 * is faked. We use the providers' REST APIs directly (no SDK dependency) and verify signatures ourselves.
 */
export type ProviderId = "stripe" | "razorpay";

export type CheckoutInit =
  | { provider: "stripe"; ref: string; redirectUrl: string }
  | { provider: "razorpay"; ref: string; keyId: string; amountMinor: number; currency: "INR" };

const env = (k: string) => process.env[k]?.trim() || "";

export const providerConfig = {
  stripe: () => ({ secret: env("STRIPE_SECRET_KEY"), webhookSecret: env("STRIPE_WEBHOOK_SECRET") }),
  razorpay: () => ({ keyId: env("RAZORPAY_KEY_ID"), keySecret: env("RAZORPAY_KEY_SECRET"), webhookSecret: env("RAZORPAY_WEBHOOK_SECRET") }),
};

export function enabledProviders(): ProviderId[] {
  const out: ProviderId[] = [];
  if (providerConfig.stripe().secret) out.push("stripe");
  const r = providerConfig.razorpay();
  if (r.keyId && r.keySecret) out.push("razorpay");
  return out;
}

type OrderForPayment = { id: string; number: string; totalMinor: number; email: string };

async function post(url: string, init: RequestInit): Promise<Record<string, unknown>> {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(15_000) });
  const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    // Log provider detail server-side only; never surface it to the browser.
    console.error("payment provider error", url, res.status, JSON.stringify(json).slice(0, 500));
    throw new Error("Payment provider rejected the request");
  }
  return json;
}

export async function createStripeCheckout(o: OrderForPayment, siteUrl: string): Promise<CheckoutInit> {
  const { secret } = providerConfig.stripe();
  const p = new URLSearchParams({
    mode: "payment",
    success_url: `${siteUrl}/checkout/success?order=${o.number}`,
    cancel_url: `${siteUrl}/cart`,
    client_reference_id: o.id,
    customer_email: o.email,
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "inr",
    "line_items[0][price_data][unit_amount]": String(o.totalMinor),
    "line_items[0][price_data][product_data][name]": `iloc.tech order ${o.number}`,
    "metadata[orderId]": o.id,
  });
  const json = await post("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/x-www-form-urlencoded", "Idempotency-Key": `order-${o.id}` },
    body: p,
  });
  if (typeof json.id !== "string" || typeof json.url !== "string") throw new Error("Unexpected Stripe response");
  return { provider: "stripe", ref: json.id, redirectUrl: json.url };
}

export async function createRazorpayOrder(o: OrderForPayment): Promise<CheckoutInit> {
  const { keyId, keySecret } = providerConfig.razorpay();
  const json = await post("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`, "Content-Type": "application/json" },
    body: JSON.stringify({ amount: o.totalMinor, currency: "INR", receipt: o.number, notes: { orderId: o.id } }),
  });
  if (typeof json.id !== "string") throw new Error("Unexpected Razorpay response");
  return { provider: "razorpay", ref: json.id, keyId, amountMinor: o.totalMinor, currency: "INR" };
}

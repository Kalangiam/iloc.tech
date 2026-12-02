import { createHmac, timingSafeEqual } from "node:crypto";

/** Pure signature checks (no I/O) so they can be unit-tested with known vectors. */
const safeEqualHex = (a: string, b: string) => {
  const x = Buffer.from(a, "utf8");
  const y = Buffer.from(b, "utf8");
  return x.length === y.length && timingSafeEqual(x, y);
};
const hmacHex = (secret: string, data: string) => createHmac("sha256", secret).update(data).digest("hex");

/** Stripe: header "t=<unix>,v1=<hex>[,v1=...]"; signed payload is `${t}.${rawBody}`. Rejects stale timestamps (replay). */
export function verifyStripeSignature(rawBody: string, header: string | null, secret: string, nowSec = Math.floor(Date.now() / 1000), toleranceSec = 300): boolean {
  if (!header || !secret) return false;
  const parts = header.split(",").map((p) => p.trim().split("="));
  const t = parts.find(([k]) => k === "t")?.[1];
  const sigs = parts.filter(([k]) => k === "v1").map(([, v]) => v);
  if (!t || !/^\d+$/.test(t) || !sigs.length) return false;
  if (Math.abs(nowSec - Number(t)) > toleranceSec) return false;
  const expected = hmacHex(secret, `${t}.${rawBody}`);
  return sigs.some((s) => safeEqualHex(s, expected));
}

/** Razorpay webhook: X-Razorpay-Signature = HMAC_SHA256(rawBody, webhookSecret). */
export function verifyRazorpayWebhook(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature || !secret) return false;
  return safeEqualHex(signature, hmacHex(secret, rawBody));
}

/** Razorpay checkout callback: HMAC_SHA256(`${order_id}|${payment_id}`, keySecret). */
export function verifyRazorpayPayment(orderId: string, paymentId: string, signature: string, keySecret: string): boolean {
  if (!orderId || !paymentId || !signature || !keySecret) return false;
  return safeEqualHex(signature, hmacHex(keySecret, `${orderId}|${paymentId}`));
}

export const _signForTests = hmacHex;

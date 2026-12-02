import { connectDb } from "@/server/db/connect";
import { WebhookEvent } from "@/server/db/models/commerce";
import { providerConfig } from "@/server/commerce/providers";
import { verifyRazorpayWebhook, verifyStripeSignature } from "@/server/commerce/signatures";
import { fulfilPaidOrder, type PaidFacts } from "@/server/commerce/fulfil";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const ok = () => new Response("ok", { status: 200 });
const reject = (status: number) => new Response(null, { status });

export async function POST(req: Request, ctx: { params: Promise<{ provider: string }> }) {
  const { provider } = await ctx.params;
  if (provider !== "stripe" && provider !== "razorpay") return reject(404);
  // Signature is computed over the exact raw bytes: read text, verify, only then parse.
  const raw = await req.text();
  if (raw.length > 512_000) return reject(413);

  let eventId = "";
  let type = "";
  let facts: PaidFacts | null = null;

  if (provider === "stripe") {
    const { webhookSecret } = providerConfig.stripe();
    if (!verifyStripeSignature(raw, req.headers.get("stripe-signature"), webhookSecret)) return reject(400);
    const evt = JSON.parse(raw) as Json;
    eventId = String(evt.id ?? ""); type = String(evt.type ?? "");
    const s = evt.data?.object as Json | undefined;
    if ((type === "checkout.session.completed" || type === "checkout.session.async_payment_succeeded") && s?.payment_status === "paid") {
      facts = { provider, providerRef: String(s.id), paymentId: typeof s.payment_intent === "string" ? s.payment_intent : undefined, amountMinor: Number(s.amount_total), currency: String(s.currency ?? "") };
    }
  } else {
    const { webhookSecret } = providerConfig.razorpay();
    if (!verifyRazorpayWebhook(raw, req.headers.get("x-razorpay-signature"), webhookSecret)) return reject(400);
    const evt = JSON.parse(raw) as Json;
    eventId = req.headers.get("x-razorpay-event-id") ?? "";
    type = String(evt.event ?? "");
    const p = evt.payload?.payment?.entity as Json | undefined;
    if (type === "payment.captured" && p?.status === "captured") {
      facts = { provider, providerRef: String(p.order_id), paymentId: String(p.id), amountMinor: Number(p.amount), currency: String(p.currency ?? "") };
    }
  }
  if (!eventId) return reject(400);

  await connectDb();
  try {
    await WebhookEvent.create({ provider, eventId, type });
  } catch (e) {
    if ((e as { code?: number }).code === 11000) return ok(); // already handled
    throw e;
  }
  if (facts) {
    try {
      await fulfilPaidOrder(facts);
    } catch (e) {
      await WebhookEvent.deleteOne({ provider, eventId }); // let the provider retry
      console.error("fulfilment failed", provider, eventId, e);
      return reject(500);
    }
  }
  return ok();
}

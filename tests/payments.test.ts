import assert from "node:assert/strict";
import { test } from "node:test";
import { _signForTests as sign, verifyRazorpayPayment, verifyRazorpayWebhook, verifyStripeSignature } from "../src/server/commerce/signatures";
import { computeTotals } from "../src/server/commerce/totals";

const body = '{"id":"evt_1","type":"checkout.session.completed"}';

test("stripe: valid signature accepted, tampered body / wrong secret / stale timestamp rejected", () => {
  const t = 1_800_000_000;
  const header = `t=${t},v1=${sign("whsec_x", `${t}.${body}`)}`;
  assert.equal(verifyStripeSignature(body, header, "whsec_x", t + 10), true);
  assert.equal(verifyStripeSignature(body + " ", header, "whsec_x", t + 10), false);
  assert.equal(verifyStripeSignature(body, header, "whsec_other", t + 10), false);
  assert.equal(verifyStripeSignature(body, header, "whsec_x", t + 3600), false);
  assert.equal(verifyStripeSignature(body, null, "whsec_x", t), false);
  assert.equal(verifyStripeSignature(body, "garbage", "whsec_x", t), false);
});

test("stripe: accepts when any of several v1 signatures matches", () => {
  const t = 1_800_000_000;
  const header = `t=${t},v1=deadbeef,v1=${sign("s", `${t}.${body}`)}`;
  assert.equal(verifyStripeSignature(body, header, "s", t), true);
});

test("razorpay webhook and payment signatures", () => {
  assert.equal(verifyRazorpayWebhook(body, sign("hook", body), "hook"), true);
  assert.equal(verifyRazorpayWebhook(body, sign("hook", body), "nope"), false);
  assert.equal(verifyRazorpayWebhook(body, null, "hook"), false);
  assert.equal(verifyRazorpayPayment("order_1", "pay_1", sign("key", "order_1|pay_1"), "key"), true);
  assert.equal(verifyRazorpayPayment("order_1", "pay_2", sign("key", "order_1|pay_1"), "key"), false);
  assert.equal(verifyRazorpayPayment("order_1", "pay_1", "short", "key"), false);
});

test("totals: sums, applies coupon, never below zero", () => {
  const c = { type: "percent" as const, value: 10, usedCount: 0, active: true };
  assert.deepEqual(computeTotals([100_000, 50_000], c), { subtotalMinor: 150_000, discountMinor: 15_000, totalMinor: 135_000, coupon: { ok: true, discountMinor: 15_000 } });
  assert.equal(computeTotals([100_000], { ...c, type: "fixed", value: 999_999 }).totalMinor, 0);
  assert.equal(computeTotals([100_000], { ...c, active: false }).totalMinor, 100_000);
  assert.equal(computeTotals([100_000]).discountMinor, 0);
});

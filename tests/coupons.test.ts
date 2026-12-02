import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluateCoupon, type CouponRule } from "../src/server/commerce/coupons";

const base: CouponRule = { type: "percent", value: 10, usedCount: 0, active: true };
const d = (s: string) => new Date(s);

test("percent discount rounds down to whole paise", () => {
  assert.deepEqual(evaluateCoupon(base, 99_999), { ok: true, discountMinor: 9_999 });
});

test("fixed discount never exceeds the subtotal", () => {
  assert.deepEqual(evaluateCoupon({ ...base, type: "fixed", value: 500_000 }, 100_000), { ok: true, discountMinor: 100_000 });
});

test("max discount caps a percent coupon", () => {
  assert.deepEqual(evaluateCoupon({ ...base, value: 50, maxDiscountMinor: 20_000 }, 1_000_000), { ok: true, discountMinor: 20_000 });
});

test("rejects inactive, not-started and expired coupons", () => {
  const now = d("2026-06-15T00:00:00Z");
  assert.equal(evaluateCoupon({ ...base, active: false }, 1000, now).ok, false);
  assert.deepEqual(evaluateCoupon({ ...base, startsAt: d("2026-07-01") }, 1000, now), { ok: false, reason: "not_started" });
  assert.deepEqual(evaluateCoupon({ ...base, expiresAt: d("2026-06-01") }, 1000, now), { ok: false, reason: "expired" });
});

test("usage limit is enforced at the boundary", () => {
  assert.equal(evaluateCoupon({ ...base, usageLimit: 5, usedCount: 4 }, 1000).ok, true);
  assert.deepEqual(evaluateCoupon({ ...base, usageLimit: 5, usedCount: 5 }, 1000), { ok: false, reason: "used_up" });
});

test("minimum order is enforced", () => {
  assert.deepEqual(evaluateCoupon({ ...base, minOrderMinor: 50_000 }, 49_999), { ok: false, reason: "min_order" });
  assert.equal(evaluateCoupon({ ...base, minOrderMinor: 50_000 }, 50_000).ok, true);
});

test("rejects non-integer or non-positive subtotals", () => {
  assert.equal(evaluateCoupon(base, 0).ok, false);
  assert.equal(evaluateCoupon(base, 10.5).ok, false);
  assert.equal(evaluateCoupon(base, -100).ok, false);
});

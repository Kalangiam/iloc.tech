/**
 * Pure coupon evaluation (no I/O) so it is trivially testable and reusable by checkout (Phase 6).
 * All amounts are integer minor units (paise). The server must call this at order time;
 * a client-side preview is only a convenience.
 */
export type CouponRule = {
  type: "percent" | "fixed";
  value: number; // percent: 1-100, fixed: paise
  minOrderMinor?: number | null;
  maxDiscountMinor?: number | null;
  startsAt?: Date | null;
  expiresAt?: Date | null;
  usageLimit?: number | null;
  usedCount: number;
  active: boolean;
};

export type CouponResult =
  | { ok: true; discountMinor: number }
  | { ok: false; reason: "inactive" | "not_started" | "expired" | "used_up" | "min_order" | "invalid_subtotal" };

export function evaluateCoupon(c: CouponRule, subtotalMinor: number, now = new Date()): CouponResult {
  if (!Number.isInteger(subtotalMinor) || subtotalMinor <= 0) return { ok: false, reason: "invalid_subtotal" };
  if (!c.active) return { ok: false, reason: "inactive" };
  if (c.startsAt && now < c.startsAt) return { ok: false, reason: "not_started" };
  if (c.expiresAt && now > c.expiresAt) return { ok: false, reason: "expired" };
  if (c.usageLimit != null && c.usedCount >= c.usageLimit) return { ok: false, reason: "used_up" };
  if (c.minOrderMinor != null && subtotalMinor < c.minOrderMinor) return { ok: false, reason: "min_order" };

  let discount = c.type === "percent" ? Math.floor((subtotalMinor * c.value) / 100) : c.value;
  if (c.maxDiscountMinor != null) discount = Math.min(discount, c.maxDiscountMinor);
  discount = Math.min(discount, subtotalMinor); // never discount below zero
  return { ok: true, discountMinor: discount };
}

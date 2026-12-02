import { evaluateCoupon, type CouponResult, type CouponRule } from "./coupons";

export type Totals = { subtotalMinor: number; discountMinor: number; totalMinor: number; coupon?: CouponResult };

/** Pure: totals from server-resolved unit prices plus an optional coupon. Integer minor units only. */
export function computeTotals(unitMinors: number[], coupon?: CouponRule | null, now = new Date()): Totals {
  const subtotalMinor = unitMinors.reduce((a, b) => a + b, 0);
  if (!coupon || subtotalMinor <= 0) return { subtotalMinor, discountMinor: 0, totalMinor: subtotalMinor };
  const result = evaluateCoupon(coupon, subtotalMinor, now);
  const discountMinor = result.ok ? result.discountMinor : 0;
  return { subtotalMinor, discountMinor, totalMinor: subtotalMinor - discountMinor, coupon: result };
}

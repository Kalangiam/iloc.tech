import type { Price } from "@/server/catalog/types";

/** Format integer minor units. Never do arithmetic on floats for money. */
export function formatMinor(amountMinor: number, currency: Price["currency"]): string {
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: amountMinor % 100 === 0 ? 0 : 2,
  }).format(amountMinor / 100);
}

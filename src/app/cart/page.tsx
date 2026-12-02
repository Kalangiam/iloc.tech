import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutButtons } from "@/components/commerce/checkout-buttons";
import { CouponBox } from "@/components/commerce/coupon-box";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import { formatMinor } from "@/lib/money";
import { requireUser } from "@/server/auth/guards";
import { resolveCart } from "@/server/commerce/cart";
import { enabledProviders } from "@/server/commerce/providers";
import { removeCoupon, removeFromCart } from "@/server/commerce/actions";

export const metadata: Metadata = { title: "Cart", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CartPage() {
  const user = await requireUser("/cart");
  const cart = await resolveCart(user.id);
  const providers = enabledProviders();
  const t = cart.totals;
  return (
    <>
      <PageHeader eyebrow="Cart" title="Your cart" crumbs={[{ label: "Home", href: "/" }, { label: "Cart" }]} />
      <Container className="py-12">
        {cart.removed.length > 0 && (
          <p role="status" className="mb-6 rounded-xl border border-border bg-secondary p-4 text-sm">
            Some items were removed because they are no longer available or you already own them: {cart.removed.join(", ")}.
          </p>
        )}
        {cart.lines.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center">
            <p className="font-medium">Your cart is empty</p>
            <p className="mt-1 text-sm text-muted-foreground">Browse products, agents and courses to get started.</p>
            <LinkButton href="/products" className="mt-5">Browse products</LinkButton>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
            <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
              {cart.lines.map((l) => (
                <li key={l.itemId} className="flex items-center justify-between gap-4 p-5">
                  <div className="min-w-0">
                    <Link href={`/${l.kind === "product" ? "products" : l.kind === "agent" ? "agentbook" : "academy"}/${l.slug}`} className="font-medium hover:underline">{l.title}</Link>
                    <p className="text-sm text-muted-foreground">{l.planName}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-medium">{formatMinor(l.unitMinor, "INR")}</span>
                    <form action={removeFromCart.bind(null, l.itemId)}><Button type="submit" variant="ghost" size="sm">Remove</Button></form>
                  </div>
                </li>
              ))}
            </ul>
            <aside className="h-fit space-y-5 rounded-2xl border border-border bg-card p-6" aria-label="Order summary">
              <h2 className="font-semibold">Order summary</h2>
              {cart.couponCode ? (
                <div className="flex items-center justify-between text-sm">
                  <span>Coupon <span className="font-mono">{cart.couponCode}</span></span>
                  <form action={removeCoupon}><Button type="submit" variant="ghost" size="sm">Remove</Button></form>
                </div>
              ) : <CouponBox />}
              {cart.couponMessage && <p role="alert" className="text-xs text-destructive">{cart.couponMessage}</p>}
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatMinor(t.subtotalMinor, "INR")}</dd></div>
                {t.discountMinor > 0 && <div className="flex justify-between"><dt className="text-muted-foreground">Discount</dt><dd>−{formatMinor(t.discountMinor, "INR")}</dd></div>}
                <div className="flex justify-between border-t border-border pt-3 text-base font-semibold"><dt>Total</dt><dd>{formatMinor(t.totalMinor, "INR")}</dd></div>
              </dl>
              <p className="text-xs text-muted-foreground">Prices are in INR and include applicable taxes.</p>
              {!user.emailVerified && <p role="alert" className="text-sm text-destructive">Verify your email address to pay. <Link href="/account" className="underline">Go to your account</Link></p>}
              {providers.length ? <CheckoutButtons providers={providers} /> : (
                <p className="rounded-xl bg-secondary p-3 text-sm">Online payments are not configured on this site yet. <Link href="/contact" className="underline">Contact us</Link> to place an order.</p>
              )}
            </aside>
          </div>
        )}
      </Container>
    </>
  );
}

"use client";

import Script from "next/script";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { confirmRazorpay, startCheckout } from "@/server/commerce/actions";

type RzpResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
declare global {
  interface Window { Razorpay?: new (o: Record<string, unknown>) => { open(): void; on(e: string, cb: () => void): void } }
}

const label = { stripe: "Pay with card (Stripe)", razorpay: "Pay with UPI / card / netbanking (Razorpay)" } as const;

export function CheckoutButtons({ providers }: { providers: ("stripe" | "razorpay")[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pay(provider: "stripe" | "razorpay") {
    setBusy(true); setError(null);
    try {
      const r = await startCheckout(provider); // Stripe redirects from the server and never returns here
      if (!r.ok) { setError(r.message); setBusy(false); return; }
      if (!window.Razorpay) { setError("The payment window failed to load. Please refresh and try again."); setBusy(false); return; }
      const rzp = new window.Razorpay({
        key: r.init.keyId, amount: r.init.amountMinor, currency: r.init.currency, order_id: r.init.ref, name: "iloc.tech",
        description: `Order ${r.orderNumber}`, prefill: { name: r.name, email: r.email },
        handler: async (resp: RzpResponse) => {
          const c = await confirmRazorpay(resp);
          router.push(`/checkout/success?order=${encodeURIComponent(c.orderNumber ?? r.orderNumber)}`);
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rzp.on("payment.failed", () => { setError("The payment did not go through. You have not been charged for access; please try again."); setBusy(false); });
      rzp.open();
    } catch (e) {
      // redirect() from the server action surfaces as a navigation, not an error
      if (e instanceof Error && /NEXT_REDIRECT/.test(e.message)) return;
      setError("Something went wrong. Please try again."); setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      {providers.includes("razorpay") && <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />}
      {providers.map((p) => (
        <Button key={p} type="button" disabled={busy} onClick={() => pay(p)} className="h-11 w-full rounded-full">{busy ? "Please wait…" : label[p]}</Button>
      ))}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

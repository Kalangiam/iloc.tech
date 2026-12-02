"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, invalid } from "@/components/forms/field";
import { useFormAction } from "@/components/forms/use-form-action";
import { saveCoupon } from "@/server/admin/site-actions";

const sel = "h-9 w-full rounded-lg border border-input bg-card px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function CouponForm() {
  const { state, onSubmit, pending } = useFormAction(saveCoupon, { ok: false });
  const e = state.fieldErrors ?? {};
  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-border bg-card p-5" noValidate>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field id="code" label="Code" required error={e.code}><Input id="code" name="code" required className="uppercase" {...invalid("code", e.code)} /></Field>
        <Field id="type" label="Type"><select id="type" name="type" className={sel} defaultValue="percent"><option value="percent">Percent off</option><option value="fixed">Fixed amount off (₹)</option></select></Field>
        <Field id="value" label="Value" required error={e.value} hint="Percent (1-100) or rupees"><Input id="value" name="value" inputMode="decimal" required {...invalid("value", e.value)} /></Field>
        <Field id="minOrder" label="Minimum order (₹)" error={e.minOrder}><Input id="minOrder" name="minOrder" inputMode="decimal" /></Field>
        <Field id="maxDiscount" label="Max discount (₹)" error={e.maxDiscount}><Input id="maxDiscount" name="maxDiscount" inputMode="decimal" /></Field>
        <Field id="usageLimit" label="Usage limit" error={e.usageLimit}><Input id="usageLimit" name="usageLimit" inputMode="numeric" /></Field>
        <Field id="startsAt" label="Starts" error={e.startsAt}><Input id="startsAt" name="startsAt" type="date" /></Field>
        <Field id="expiresAt" label="Expires (end of day)" error={e.expiresAt}><Input id="expiresAt" name="expiresAt" type="date" /></Field>
      </div>
      <div className="flex items-center gap-4">
        <Button type="submit" disabled={pending}>{pending ? "Creating…" : "Create coupon"}</Button>
        {state.message && <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-success" : "text-destructive"}`}>{state.message}</p>}
      </div>
    </form>
  );
}

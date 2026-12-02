"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFormAction } from "@/components/forms/use-form-action";
import { applyCoupon } from "@/server/commerce/actions";

export function CouponBox() {
  const { state, onSubmit, pending } = useFormAction(applyCoupon, { ok: false });
  return (
    <form onSubmit={onSubmit} className="space-y-2" noValidate>
      <div className="flex gap-2">
        <Input name="code" placeholder="Coupon code" aria-label="Coupon code" className="uppercase" />
        <Button type="submit" variant="outline" disabled={pending}>Apply</Button>
      </div>
      {state.message && <p role={state.ok ? "status" : "alert"} className={`text-xs ${state.ok ? "text-success" : "text-destructive"}`}>{state.message}</p>}
    </form>
  );
}

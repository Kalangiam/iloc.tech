"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, invalid } from "@/components/forms/field";
import { useFormAction } from "@/components/forms/use-form-action";
import { saveReview } from "@/server/admin/site-actions";

const sel = "h-9 w-full rounded-lg border border-input bg-card px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function ReviewForm({ items }: { items: { value: string; label: string }[] }) {
  const { state, onSubmit, pending } = useFormAction(saveReview, { ok: false });
  const e = state.fieldErrors ?? {};
  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-border bg-card p-5" noValidate>
      <p className="text-sm text-muted-foreground">Add only genuine feedback you have permission to publish. There is no public submission form.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="authorName" label="Name" required error={e.authorName}><Input id="authorName" name="authorName" required {...invalid("authorName", e.authorName)} /></Field>
        <Field id="authorRole" label="Role / organisation" error={e.authorRole}><Input id="authorRole" name="authorRole" /></Field>
        <Field id="rating" label="Rating" error={e.rating}>
          <select id="rating" name="rating" className={sel} defaultValue=""><option value="">No rating</option>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}</select>
        </Field>
        <Field id="item" label="About" error={e.item} hint="Optional. Linked reviews appear on that item's page.">
          <select id="item" name="item" className={sel} defaultValue=""><option value="">General (company)</option>{items.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}</select>
        </Field>
      </div>
      <Field id="body" label="Review" required error={e.body}><Textarea id="body" name="body" rows={3} maxLength={1000} required {...invalid("body", e.body)} /></Field>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="showOnHome" /> Show on homepage</label>
      <div className="flex items-center gap-4">
        <Button type="submit" disabled={pending}>{pending ? "Adding…" : "Add review"}</Button>
        {state.message && <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-success" : "text-destructive"}`}>{state.message}</p>}
      </div>
    </form>
  );
}

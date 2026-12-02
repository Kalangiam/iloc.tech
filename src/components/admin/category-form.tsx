"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, invalid } from "@/components/forms/field";
import { useFormAction } from "@/components/forms/use-form-action";
import { createCategory } from "@/server/admin/actions";

const sel = "h-9 w-full rounded-lg border border-input bg-card px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function CategoryForm() {
  const { state, onSubmit, pending } = useFormAction(createCategory, { ok: false });
  const e = state.fieldErrors ?? {};
  return (
    <form onSubmit={onSubmit} className="grid items-start gap-4 rounded-2xl border border-border bg-card p-5 sm:grid-cols-[160px_1fr_1fr_auto]" noValidate>
      <Field id="kind" label="Type">
        <select id="kind" name="kind" className={sel} defaultValue="product"><option value="product">Product</option><option value="agent">AI agent</option><option value="course">Course</option></select>
      </Field>
      <Field id="name" label="Name" error={e.name}><Input id="name" name="name" required {...invalid("name", e.name)} /></Field>
      <Field id="slug" label="Slug (optional)" error={e.slug}><Input id="slug" name="slug" {...invalid("slug", e.slug)} /></Field>
      <Button type="submit" disabled={pending} className="h-9 sm:mt-[1.375rem]">{pending ? "Adding…" : "Add"}</Button>
      {state.message && <p role={state.ok ? "status" : "alert"} className={`text-sm sm:col-span-4 ${state.ok ? "text-success" : "text-destructive"}`}>{state.message}</p>}
    </form>
  );
}

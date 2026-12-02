"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { budgetRanges, enquiryServices } from "@/config/services";
import { submitEnquiry, type EnquiryState } from "@/server/enquiries/submit";

const initial: EnquiryState = { ok: false };
const selectClass =
  "h-9 w-full rounded-lg border border-input bg-card px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-[invalid=true]:border-destructive";

function Field({ id, label, error, required, children }: { id: string; label: string; error?: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}{required && <span className="text-destructive"> *</span>}</Label>
      {children}
      {error && <p id={`${id}-error`} role="alert" className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

export function EnquiryForm({ defaultService, refSlug }: { defaultService?: string; refSlug?: string }) {
  const [state, action, pending] = useActionState(submitEnquiry, initial);
  const e = state.fieldErrors ?? {};

  if (state.ok) {
    return (
      <div role="status" className="rounded-2xl border border-border bg-card p-8 text-center shadow-card">
        <CheckCircle2 className="mx-auto size-8 text-success" aria-hidden />
        <p className="mt-3 font-medium">{state.message}</p>
      </div>
    );
  }

  const inv = (k: keyof typeof e) => ({ "aria-invalid": e[k] ? true : undefined, "aria-describedby": e[k] ? `${k}-error` : undefined }) as const;

  return (
    <form action={action} className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8" noValidate>
      {/* Honeypot: hidden from people and assistive tech */}
      <div aria-hidden className="absolute -left-[9999px]" >
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {refSlug && <input type="hidden" name="ref" value={refSlug} />}
      {state.message && !state.ok && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.message}</p>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Name" required error={e.name}><Input id="name" name="name" autoComplete="name" required {...inv("name")} /></Field>
        <Field id="email" label="Email" required error={e.email}><Input id="email" name="email" type="email" autoComplete="email" required {...inv("email")} /></Field>
        <Field id="phone" label="Phone" error={e.phone}><Input id="phone" name="phone" type="tel" autoComplete="tel" {...inv("phone")} /></Field>
        <Field id="organization" label="Organisation" error={e.organization}><Input id="organization" name="organization" autoComplete="organization" {...inv("organization")} /></Field>
      </div>
      <Field id="service" label="Service required" required error={e.service}>
        <select id="service" name="service" defaultValue={defaultService ?? ""} required className={selectClass} {...inv("service")}>
          <option value="" disabled>Select a service</option>
          {enquiryServices.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </Field>
      <Field id="description" label="Project description" required error={e.description}>
        <Textarea id="description" name="description" rows={5} required maxLength={4000} {...inv("description")} />
      </Field>
      <Field id="budget" label="Budget range (optional)" error={e.budget}>
        <select id="budget" name="budget" defaultValue="" className={selectClass}>
          <option value="">Prefer not to say</option>
          {budgetRanges.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
      </Field>
      <Button type="submit" disabled={pending} className="h-11 w-full rounded-full sm:w-auto sm:px-8">{pending ? "Sending…" : "Send enquiry"}</Button>
    </form>
  );
}

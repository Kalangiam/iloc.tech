"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, invalid } from "@/components/forms/field";
import { useFormAction } from "@/components/forms/use-form-action";
import { saveSettings } from "@/server/admin/site-actions";

export type SettingsDefaults = {
  contact: { email: string; phone: string; address: string };
  social: { linkedin: string; instagram: string; youtube: string; x: string; github: string };
  homepage: { heroHeadline: string; heroText: string; ctaHeadline: string };
  founders: { name: string; role: string; bio: string; photoUrl: string }[];
};

const card = "space-y-4 rounded-2xl border border-border bg-card p-6";
const socials = [["linkedin", "LinkedIn"], ["instagram", "Instagram"], ["youtube", "YouTube"], ["x", "X"], ["github", "GitHub"]] as const;

export function SettingsForm({ d }: { d: SettingsDefaults }) {
  const { state, onSubmit, pending } = useFormAction(saveSettings, { ok: false });
  const e = state.fieldErrors ?? {};
  const slots = Array.from({ length: 4 }, (_, i) => d.founders[i]);
  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      <section className={card}>
        <h2 className="font-semibold">Contact details</h2>
        <p className="text-sm text-muted-foreground">Shown in the footer and on the Contact page. Leave a field empty to hide it.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="email" label="Email" error={e.email}><Input id="email" name="email" type="email" defaultValue={d.contact.email} {...invalid("email", e.email)} /></Field>
          <Field id="phone" label="Phone" error={e.phone}><Input id="phone" name="phone" defaultValue={d.contact.phone} {...invalid("phone", e.phone)} /></Field>
        </div>
        <Field id="address" label="Address" error={e.address}><Textarea id="address" name="address" rows={2} defaultValue={d.contact.address} /></Field>
      </section>

      <section className={card}>
        <h2 className="font-semibold">Social links</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {socials.map(([k, label]) => (
            <Field key={k} id={k} label={label} error={e[k]}><Input id={k} name={k} placeholder="https://" defaultValue={d.social[k]} {...invalid(k, e[k])} /></Field>
          ))}
        </div>
      </section>

      <section className={card}>
        <h2 className="font-semibold">Homepage text</h2>
        <p className="text-sm text-muted-foreground">Empty fields use the built-in default wording.</p>
        <Field id="heroHeadline" label="Hero headline" error={e.heroHeadline}><Input id="heroHeadline" name="heroHeadline" maxLength={120} defaultValue={d.homepage.heroHeadline} /></Field>
        <Field id="heroText" label="Hero paragraph" error={e.heroText}><Textarea id="heroText" name="heroText" rows={3} maxLength={400} defaultValue={d.homepage.heroText} /></Field>
        <Field id="ctaHeadline" label="Closing call-to-action headline" error={e.ctaHeadline}><Input id="ctaHeadline" name="ctaHeadline" maxLength={120} defaultValue={d.homepage.ctaHeadline} /></Field>
      </section>

      <section className={card}>
        <h2 className="font-semibold">Founders</h2>
        <p className="text-sm text-muted-foreground">Up to four people. Photos: PNG, JPEG or WebP, max 3 MB. Clear all names to use the defaults.</p>
        <div className="grid gap-5 lg:grid-cols-2">
          {slots.map((f, i) => (
            <fieldset key={i} className="space-y-3 rounded-xl border border-border p-4">
              <legend className="px-1 text-xs text-muted-foreground">Person {i + 1}</legend>
              <Field id={`f${i}_name`} label="Name" error={e[`f${i}_name`]}><Input id={`f${i}_name`} name={`f${i}_name`} defaultValue={f?.name} /></Field>
              <Field id={`f${i}_role`} label="Role"><Input id={`f${i}_role`} name={`f${i}_role`} defaultValue={f?.role} placeholder="Founder" /></Field>
              <Field id={`f${i}_bio`} label="Bio"><Textarea id={`f${i}_bio`} name={`f${i}_bio`} rows={3} maxLength={1200} defaultValue={f?.bio} /></Field>
              {f?.photoUrl && (
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.photoUrl} alt="" className="size-14 rounded-full object-cover" />
                  <input type="hidden" name={`f${i}_keepPhoto`} value={f.photoUrl} />
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" name={`f${i}_removePhoto`} /> Remove photo</label>
                </div>
              )}
              <Field id={`f${i}_photo`} label={f?.photoUrl ? "Replace photo" : "Photo"} error={e[`f${i}_photo`]}>
                <input id={`f${i}_photo`} name={`f${i}_photo`} type="file" accept="image/png,image/jpeg,image/webp" className="block w-full text-sm" />
              </Field>
            </fieldset>
          ))}
        </div>
      </section>

      <div className="flex items-center gap-4">
        <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save settings"}</Button>
        {state.message && <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-success" : "text-destructive"}`}>{state.message}</p>}
      </div>
    </form>
  );
}

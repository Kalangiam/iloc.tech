"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, invalid } from "@/components/forms/field";
import { useFormAction } from "@/components/forms/use-form-action";
import { saveItem } from "@/server/admin/actions";
import type { ActionState } from "@/lib/validation/auth";

export type ItemDefaults = {
  id?: string;
  title?: string; slug?: string; summary?: string; description?: string; category?: string;
  status?: string; purchaseModel?: string; publishStatus?: string; featured?: boolean;
  demoUrl?: string; videoUrl?: string; agentMode?: string; courseType?: string; instructor?: string; duration?: string; level?: string;
  images?: { url: string; alt: string }[];
  features?: string[];
  details?: {
    modules?: string[]; technologies?: string[]; requirements?: string[]; outcomes?: string[]; prerequisites?: string[];
    licensing?: string; installation?: string; support?: string;
    faqs?: { q: string; a: string }[]; curriculum?: { title: string; lessons: string[] }[];
  };
  plans?: { name: string; description?: string; prices: { amountMinor: number; discountedMinor?: number; interval?: string }[]; features: string[] }[];
};

const initial: ActionState = { ok: false };
const sel = "h-9 w-full rounded-lg border border-input bg-card px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";
const join = (a?: string[]) => (a ?? []).join("\n");

function Group({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-5 rounded-2xl border border-border bg-card p-6">
      <legend className="px-2 text-base font-semibold">{title}</legend>
      {hint && <p className="-mt-2 text-xs text-muted-foreground">{hint}</p>}
      {children}
    </fieldset>
  );
}

export function ItemForm({ kind, categories, defaults = {} }: { kind: "product" | "agent" | "course"; categories: { slug: string; name: string }[]; defaults?: ItemDefaults }) {
  const { state, onSubmit, pending } = useFormAction(saveItem, initial);
  const e = state.fieldErrors ?? {};
  const [kept, setKept] = useState((defaults.images ?? []).map((i) => i.url));
  const d = defaults.details ?? {};
  const plans = defaults.plans ?? [];

  return (
    <form onSubmit={onSubmit} className="space-y-8" noValidate>
      <input type="hidden" name="id" value={defaults.id ?? ""} />
      <input type="hidden" name="kind" value={kind} />
      {state.message && (
        <p role={state.ok ? "status" : "alert"} className={`rounded-lg px-3 py-2 text-sm ${state.ok ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"}`}>{state.message}</p>
      )}

      <Group title="Basics">
        <Field id="title" label="Title" required error={e.title}><Input id="title" name="title" defaultValue={defaults.title} required {...invalid("title", e.title)} /></Field>
        <Field id="slug" label="URL slug" error={e.slug} hint="Leave empty to generate from the title."><Input id="slug" name="slug" defaultValue={defaults.slug} {...invalid("slug", e.slug)} /></Field>
        <Field id="summary" label="Short summary" required error={e.summary} hint="Shown on cards (max 300 characters)."><Textarea id="summary" name="summary" rows={2} maxLength={300} defaultValue={defaults.summary} required {...invalid("summary", e.summary)} /></Field>
        <Field id="description" label="Full description" error={e.description}><Textarea id="description" name="description" rows={7} defaultValue={defaults.description} {...invalid("description", e.description)} /></Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="category" label="Category" required error={e.category}>
            <select id="category" name="category" defaultValue={defaults.category ?? ""} className={sel} {...invalid("category", e.category)}>
              <option value="" disabled>Select a category</option>
              {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </Field>
          <Field id="status" label="Availability">
            <select id="status" name="status" defaultValue={defaults.status ?? "coming_soon"} className={sel}>
              <option value="available">Available</option><option value="beta">Beta</option>
              <option value="coming_soon">Coming soon</option><option value="in_development">In development</option>
            </select>
          </Field>
        </div>
        <Field id="features" label="Key features" hint="One per line."><Textarea id="features" name="features" rows={4} defaultValue={join(defaults.features)} /></Field>
      </Group>

      {kind === "agent" && (
        <Group title="Agent" hint="Be honest: only choose a production mode when a real backend exists.">
          <Field id="agentMode" label="Execution mode">
            <select id="agentMode" name="agentMode" defaultValue={defaults.agentMode ?? "demo"} className={sel}>
              <option value="demo">Demo (not production-ready)</option><option value="external_link">External link</option>
              <option value="api_connected">API connected</option><option value="hosted">Hosted on iloc.tech</option>
            </select>
          </Field>
        </Group>
      )}

      {kind === "course" && (
        <Group title="Course">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="courseType" label="Course type">
              <select id="courseType" name="courseType" defaultValue={defaults.courseType ?? "recorded"} className={sel}>
                {["recorded", "live", "masterclass", "workshop", "cohort"].map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
            <Field id="instructor" label="Instructor"><Input id="instructor" name="instructor" defaultValue={defaults.instructor} /></Field>
            <Field id="duration" label="Duration"><Input id="duration" name="duration" placeholder="e.g. 12 weeks" defaultValue={defaults.duration} /></Field>
            <Field id="level" label="Level"><Input id="level" name="level" placeholder="e.g. Beginner" defaultValue={defaults.level} /></Field>
          </div>
          <Field id="outcomes" label="What students will learn" hint="One per line."><Textarea id="outcomes" name="outcomes" rows={4} defaultValue={join(d.outcomes)} /></Field>
          <Field id="prerequisites" label="Prerequisites" hint="One per line."><Textarea id="prerequisites" name="prerequisites" rows={3} defaultValue={join(d.prerequisites)} /></Field>
          <Field id="curriculum" label="Curriculum" hint="One module per line: Module title: lesson one; lesson two"><Textarea id="curriculum" name="curriculum" rows={5} defaultValue={(d.curriculum ?? []).map((m) => `${m.title}: ${m.lessons.join("; ")}`).join("\n")} /></Field>
        </Group>
      )}

      {kind === "product" && (
        <Group title="Product details">
          <Field id="modules" label="Modules" hint="One per line."><Textarea id="modules" name="modules" rows={4} defaultValue={join(d.modules)} /></Field>
          <Field id="technologies" label="Technologies used" hint="One per line."><Textarea id="technologies" name="technologies" rows={3} defaultValue={join(d.technologies)} /></Field>
          <Field id="requirements" label="System requirements" hint="One per line."><Textarea id="requirements" name="requirements" rows={3} defaultValue={join(d.requirements)} /></Field>
          <Field id="licensing" label="Licensing information"><Textarea id="licensing" name="licensing" rows={3} defaultValue={d.licensing} /></Field>
          <Field id="installation" label="Installation information"><Textarea id="installation" name="installation" rows={3} defaultValue={d.installation} /></Field>
          <Field id="support" label="Customer support information"><Textarea id="support" name="support" rows={3} defaultValue={d.support} /></Field>
        </Group>
      )}

      <Group title="Pricing" hint="Prices are in rupees. Leave all plans empty for “contact for pricing”.">
        <Field id="purchaseModel" label="Purchase model">
          <select id="purchaseModel" name="purchaseModel" defaultValue={defaults.purchaseModel ?? "contact"} className={sel}>
            <option value="one_time">One-time purchase</option><option value="subscription">Subscription</option>
            <option value="license">License-based</option><option value="quotation">Custom quotation</option><option value="contact">Contact for pricing</option>
          </select>
        </Field>
        {[1, 2, 3].map((i) => {
          const p = plans[i - 1];
          const pr = p?.prices[0];
          return (
            <div key={i} className="space-y-3 rounded-xl border border-border p-4">
              <p className="text-sm font-medium">Plan {i}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field id={`plan${i}_name`} label="Name"><Input id={`plan${i}_name`} name={`plan${i}_name`} defaultValue={p?.name} /></Field>
                <Field id={`plan${i}_desc`} label="Description"><Input id={`plan${i}_desc`} name={`plan${i}_desc`} defaultValue={p?.description} /></Field>
                <Field id={`plan${i}_price`} label="Price (₹)" error={e[`plan${i}_price`]}><Input id={`plan${i}_price`} name={`plan${i}_price`} type="number" min={0} step="0.01" defaultValue={pr ? pr.amountMinor / 100 : ""} {...invalid(`plan${i}_price`, e[`plan${i}_price`])} /></Field>
                <Field id={`plan${i}_discount`} label="Discounted price (₹)" error={e[`plan${i}_discount`]}><Input id={`plan${i}_discount`} name={`plan${i}_discount`} type="number" min={0} step="0.01" defaultValue={pr?.discountedMinor != null ? pr.discountedMinor / 100 : ""} {...invalid(`plan${i}_discount`, e[`plan${i}_discount`])} /></Field>
                <Field id={`plan${i}_interval`} label="Billing interval">
                  <select id={`plan${i}_interval`} name={`plan${i}_interval`} defaultValue={pr?.interval ?? ""} className={sel}>
                    <option value="">One-time</option><option value="month">Monthly</option><option value="year">Yearly</option>
                  </select>
                </Field>
              </div>
              <Field id={`plan${i}_features`} label="Plan features" hint="One per line."><Textarea id={`plan${i}_features`} name={`plan${i}_features`} rows={2} defaultValue={join(p?.features)} /></Field>
            </div>
          );
        })}
      </Group>

      <Group title="Media">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="demoUrl" label="Live demo URL" error={e.demoUrl}><Input id="demoUrl" name="demoUrl" type="url" defaultValue={defaults.demoUrl} placeholder="https://" {...invalid("demoUrl", e.demoUrl)} /></Field>
          <Field id="videoUrl" label="Video URL (YouTube or Vimeo)" error={e.videoUrl}><Input id="videoUrl" name="videoUrl" type="url" defaultValue={defaults.videoUrl} placeholder="https://" {...invalid("videoUrl", e.videoUrl)} /></Field>
        </div>
        {(defaults.images ?? []).length > 0 && (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(defaults.images ?? []).map((im) => (
              <li key={im.url} className="space-y-1.5 text-xs">
                <Image src={im.url} alt={im.alt} width={240} height={150} className="aspect-[8/5] w-full rounded-lg border border-border object-cover" />
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={kept.includes(im.url)} onChange={(ev) => setKept((k) => ev.target.checked ? [...k, im.url] : k.filter((u) => u !== im.url))} className="accent-[var(--brand)]" />
                  Keep
                </label>
                {kept.includes(im.url) && <input type="hidden" name="keepImages" value={im.url} />}
              </li>
            ))}
          </ul>
        )}
        <Field id="newImages" label="Add images" error={e.newImages} hint="PNG, JPEG or WebP, up to 3 MB each, 8 per item (add two or three at a time). The first image is the card thumbnail.">
          <input id="newImages" name="newImages" type="file" multiple accept="image/png,image/jpeg,image/webp" className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-secondary file:px-3 file:py-2 file:text-sm" />
        </Field>
      </Group>

      <Group title="FAQs">
        <Field id="faqs" label="Frequently asked questions" hint="One per line: Question | Answer"><Textarea id="faqs" name="faqs" rows={4} defaultValue={(d.faqs ?? []).map((f) => `${f.q} | ${f.a}`).join("\n")} /></Field>
      </Group>

      <Group title="Publishing">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="publishStatus" label="Visibility">
            <select id="publishStatus" name="publishStatus" defaultValue={defaults.publishStatus ?? "draft"} className={sel}>
              <option value="draft">Draft (hidden)</option><option value="published">Published</option><option value="archived">Archived (hidden)</option>
            </select>
          </Field>
          <label className="flex items-center gap-2 self-end pb-2 text-sm"><input type="checkbox" name="featured" defaultChecked={defaults.featured} className="size-4 accent-[var(--brand)]" /> Featured on the homepage</label>
        </div>
      </Group>

      <div className="sticky bottom-4 flex justify-end">
        <Button type="submit" disabled={pending} className="h-11 rounded-full px-8 shadow-card">{pending ? "Saving…" : defaults.id ? "Save changes" : "Create"}</Button>
      </div>
    </form>
  );
}

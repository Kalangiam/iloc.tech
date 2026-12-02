"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, invalid } from "@/components/forms/field";
import { useFormAction } from "@/components/forms/use-form-action";
import { saveContent } from "@/server/admin/content-actions";

export function ContentForm({ itemId, kind, lessons, sessions, launchUrl, instructions }: { itemId: string; kind: string; lessons: string; sessions: string; launchUrl: string; instructions: string }) {
  const { state, onSubmit, pending } = useFormAction(saveContent, { ok: false });
  const e = state.fieldErrors ?? {};
  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      <input type="hidden" name="itemId" value={itemId} />
      {kind === "course" && (
        <>
          <section className="space-y-3 rounded-2xl border border-border bg-card p-6">
            <h2 className="font-semibold">Lessons</h2>
            <Field id="lessons" label="One lesson per line" error={e.lessons} hint="Module | Lesson title | video URL (YouTube or Vimeo, optional) | minutes (optional)">
              <Textarea id="lessons" name="lessons" rows={10} defaultValue={lessons} className="font-mono text-xs" {...invalid("lessons", e.lessons)} />
            </Field>
          </section>
          <section className="space-y-3 rounded-2xl border border-border bg-card p-6">
            <h2 className="font-semibold">Live sessions</h2>
            <Field id="sessions" label="One session per line" error={e.sessions} hint="2026-06-01T18:30+05:30 | Title | join link (optional) | minutes (optional). Without an offset the time is UTC.">
              <Textarea id="sessions" name="sessions" rows={5} defaultValue={sessions} className="font-mono text-xs" {...invalid("sessions", e.sessions)} />
            </Field>
          </section>
        </>
      )}
      <section className="space-y-3 rounded-2xl border border-border bg-card p-6">
        <h2 className="font-semibold">{kind === "course" ? "Extra access details" : "Access for buyers"}</h2>
        <p className="text-sm text-muted-foreground">Shown only to people who have bought this item.</p>
        <Field id="launchUrl" label={kind === "agent" ? "Agent launch URL" : "Access / download link"} error={e.launchUrl}><Input id="launchUrl" name="launchUrl" placeholder="https://" defaultValue={launchUrl} {...invalid("launchUrl", e.launchUrl)} /></Field>
        <Field id="instructions" label="Instructions"><Textarea id="instructions" name="instructions" rows={5} maxLength={4000} defaultValue={instructions} /></Field>
      </section>
      <div className="flex items-center gap-4">
        <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save content"}</Button>
        {state.message && <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-success" : "text-destructive"}`}>{state.message}</p>}
      </div>
    </form>
  );
}

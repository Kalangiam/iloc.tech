import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Circle, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { videoEmbed } from "@/lib/video";
import { requireUser } from "@/server/auth/guards";
import { connectDb } from "@/server/db/connect";
import { ItemAccess, Lesson, LiveSession, Progress } from "@/server/db/models/learning";
import { getEntitledItem } from "@/server/learning/access";
import { setLessonDone } from "@/server/learning/actions";

export const metadata: Metadata = { title: "Course", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Sessions stay listed for 3 hours after they start. */
const recentCutoff = () => new Date(Date.now() - 3 * 3600_000);

export default async function CoursePlayer({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ lesson?: string }> }) {
  const { slug } = await params;
  const user = await requireUser(`/account/courses/${slug}`);
  const found = await getEntitledItem(user, "course", slug);
  if (!found) notFound();
  const { item, preview } = found;
  await connectDb();
  const [lessons, done, sessions, access] = await Promise.all([
    Lesson.find({ itemId: item._id }).sort({ order: 1 }).lean(),
    Progress.find({ userId: user.id, itemId: item._id }).lean(),
    LiveSession.find({ itemId: item._id, startsAt: { $gte: recentCutoff() } }).sort({ startsAt: 1 }).lean(),
    ItemAccess.findOne({ itemId: item._id }).lean(),
  ]);
  const doneSet = new Set(done.map((d) => String(d.lessonId)));
  const { lesson: wanted } = await searchParams;
  const current = lessons.find((l) => String(l._id) === wanted) ?? lessons.find((l) => !doneSet.has(String(l._id))) ?? lessons[0];
  const embed = current?.videoUrl ? videoEmbed(current.videoUrl) : null;
  const modules = [...new Set(lessons.map((l) => l.module))];
  const isDone = current ? doneSet.has(String(current._id)) : false;

  return (
    <div className="space-y-8">
      <div>
        <Link href="/account/courses" className="text-sm text-muted-foreground hover:text-foreground">← My Courses</Link>
        <h1 className="mt-1 text-2xl font-semibold">{item.title}</h1>
        {preview && <p className="mt-1 text-xs text-muted-foreground">Staff preview: you have not bought this course.</p>}
      </div>
      {lessons.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">Lessons for this course are being prepared. You will find them here as soon as they are added.</p>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
          <div className="min-w-0 space-y-4">
            {embed ? (
              <div className="aspect-video overflow-hidden rounded-2xl border border-border"><iframe src={embed} title={current.title} loading="lazy" allow="encrypted-media; picture-in-picture" allowFullScreen className="size-full" /></div>
            ) : current?.videoUrl ? (
              <a href={current.videoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-brand underline">Open lesson video <ExternalLink className="size-4" aria-hidden /></a>
            ) : (
              <p className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">This lesson has no video attached.</p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">{current.title}</h2>
              {!preview && <form action={setLessonDone.bind(null, String(current._id), !isDone)}><Button type="submit" variant={isDone ? "outline" : "default"} size="sm">{isDone ? "Mark as not done" : "Mark as complete"}</Button></form>}
            </div>
          </div>
          <nav aria-label="Lessons" className="space-y-4 text-sm">
            {modules.map((m) => (
              <div key={m}>
                <p className="mb-1 font-semibold">{m}</p>
                <ul className="space-y-0.5">
                  {lessons.filter((l) => l.module === m).map((l) => {
                    const id = String(l._id);
                    return (
                      <li key={id}>
                        <Link href={`/account/courses/${slug}?lesson=${id}`} aria-current={current && id === String(current._id) ? "true" : undefined}
                          className={`flex items-start gap-2 rounded-lg px-2 py-1.5 hover:bg-secondary/60 ${current && id === String(current._id) ? "bg-secondary font-medium" : "text-muted-foreground"}`}>
                          {doneSet.has(id) ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-label="Completed" /> : <Circle className="mt-0.5 size-4 shrink-0" aria-hidden />}
                          <span>{l.title}{l.minutes ? <span className="text-xs"> · {l.minutes} min</span> : null}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      )}

      {sessions.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-semibold">Live classes</h2>
          <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
            {sessions.map((s) => (
              <li key={String(s._id)} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                <span><span className="font-medium">{s.title}</span> <span className="text-muted-foreground">· {s.startsAt.toUTCString().replace(" GMT", " UTC")}{s.minutes ? ` · ${s.minutes} min` : ""}</span></span>
                {s.joinUrl ? <a href={s.joinUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-brand hover:underline">Join <ExternalLink className="size-4" aria-hidden /></a> : <span className="text-xs text-muted-foreground">Link coming soon</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
      {(access?.launchUrl || access?.instructions) && (
        <section className="space-y-2 rounded-2xl border border-border bg-card p-5 text-sm">
          <h2 className="font-semibold">Course resources</h2>
          {access.launchUrl && <a href={access.launchUrl} target="_blank" rel="noopener noreferrer" className="text-brand underline">{access.launchUrl}</a>}
          {access.instructions && <p className="whitespace-pre-line text-muted-foreground">{access.instructions}</p>}
        </section>
      )}
    </div>
  );
}

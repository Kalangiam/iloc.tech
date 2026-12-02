import type { Metadata } from "next";
import Link from "next/link";
import { EmptySection } from "@/components/account/empty-section";
import { requireUser } from "@/server/auth/guards";
import { connectDb } from "@/server/db/connect";
import { Lesson, Progress } from "@/server/db/models/learning";
import { listEntitled } from "@/server/learning/access";

export const metadata: Metadata = { title: "My Courses" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const user = await requireUser("/account/courses");
  const courses = await listEntitled(user.id, "course");
  if (!courses.length) return <EmptySection title="My Courses" description="Courses you enrol in, with progress and live class links, will appear here." cta={{ label: "Browse courses", href: "/academy" }} />;
  await connectDb();
  const ids = courses.map((c) => c.item._id);
  const [lessons, done] = await Promise.all([Lesson.find({ itemId: { $in: ids } }).select("itemId").lean(), Progress.find({ userId: user.id, itemId: { $in: ids } }).select("itemId").lean()]);
  const count = (arr: { itemId: unknown }[], id: unknown) => arr.filter((x) => String(x.itemId) === String(id)).length;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">My Courses</h1>
      <ul className="grid gap-4 sm:grid-cols-2">
        {courses.map(({ item }) => {
          const total = count(lessons, item._id), d = count(done, item._id);
          const pct = total ? Math.round((d / total) * 100) : 0;
          return (
            <li key={item.slug} className="rounded-2xl border border-border bg-card p-5">
              <Link href={`/account/courses/${item.slug}`} className="font-semibold hover:underline">{item.title}</Link>
              <p className="mt-1 text-sm text-muted-foreground">{total ? `${d} of ${total} lessons complete` : "Lessons are being prepared"}</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress"><div className="h-full bg-brand" style={{ width: `${pct}%` }} /></div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

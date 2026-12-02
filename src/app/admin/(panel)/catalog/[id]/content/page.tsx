import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentForm } from "@/components/admin/content-form";
import { requirePermission } from "@/server/auth/guards";
import { connectDb } from "@/server/db/connect";
import { CatalogItem } from "@/server/db/models/catalog-item";
import { ItemAccess, Lesson, LiveSession } from "@/server/db/models/learning";

export const metadata: Metadata = { title: "Delivery content" };
export const dynamic = "force-dynamic";

export default async function ContentAdmin({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("catalog:write");
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/.test(id)) notFound();
  await connectDb();
  const item = await CatalogItem.findById(id).lean();
  if (!item) notFound();
  const [lessons, sessions, access] = await Promise.all([
    Lesson.find({ itemId: id }).sort({ order: 1 }).lean(),
    LiveSession.find({ itemId: id }).sort({ startsAt: 1 }).lean(),
    ItemAccess.findOne({ itemId: id }).lean(),
  ]);
  return (
    <div className="space-y-6">
      <div>
        <Link href={`/admin/catalog/${id}`} className="text-sm text-muted-foreground hover:text-foreground">← {item.title}</Link>
        <h1 className="mt-1 text-2xl font-semibold">Delivery content</h1>
        <p className="text-sm text-muted-foreground">What buyers receive after payment. Nothing here is public.</p>
      </div>
      <ContentForm
        itemId={id} kind={item.kind}
        lessons={lessons.map((l) => [l.module, l.title, l.videoUrl ?? "", l.minutes ?? ""].join(" | ").replace(/( \| )+$/, "")).join("\n")}
        sessions={sessions.map((s) => [s.startsAt.toISOString().slice(0, 16) + "Z", s.title, s.joinUrl ?? "", s.minutes ?? ""].join(" | ").replace(/( \| )+$/, "")).join("\n")}
        launchUrl={access?.launchUrl ?? ""} instructions={access?.instructions ?? ""}
      />
    </div>
  );
}

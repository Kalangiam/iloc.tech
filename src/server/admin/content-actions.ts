"use server";

import { revalidatePath } from "next/cache";
import { connectDb } from "@/server/db/connect";
import { CatalogItem } from "@/server/db/models/catalog-item";
import { ItemAccess, Lesson, LiveSession, Progress } from "@/server/db/models/learning";
import { requirePermission } from "@/server/auth/guards";
import { audit } from "@/server/security/audit";
import { httpUrl, parseLessons, parseSessions } from "@/lib/content-parse";
import type { ActionState } from "@/lib/validation/auth";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

/**
 * Replaces an item's delivery content from the line-based editor. Lessons keep their id when module+title
 * match an existing lesson, so students' progress survives re-ordering and edits.
 */
export async function saveContent(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await requirePermission("catalog:write");
  const id = str(form, "itemId");
  if (!/^[a-f0-9]{24}$/.test(id)) return { ok: false, message: "Invalid item." };
  await connectDb();
  const item = await CatalogItem.findById(id).lean();
  if (!item) return { ok: false, message: "This item no longer exists." };

  const errors: Record<string, string> = {};
  const lessons = item.kind === "course" ? parseLessons(str(form, "lessons")) : { rows: [], errors: [] };
  const sessions = item.kind === "course" ? parseSessions(str(form, "sessions")) : { rows: [], errors: [] };
  if (lessons.errors.length) errors.lessons = lessons.errors.slice(0, 5).join(" ");
  if (sessions.errors.length) errors.sessions = sessions.errors.slice(0, 5).join(" ");
  if (lessons.rows.length > 300) errors.lessons = "At most 300 lessons.";
  if (sessions.rows.length > 100) errors.sessions = "At most 100 live sessions.";
  const launchRaw = str(form, "launchUrl");
  const launchUrl = launchRaw ? httpUrl(launchRaw) : null;
  if (launchRaw && !launchUrl) errors.launchUrl = "Enter a full http(s) URL";
  const instructions = str(form, "instructions").slice(0, 4000);
  if (Object.keys(errors).length) return { ok: false, message: "Please correct the highlighted fields.", fieldErrors: errors };

  if (item.kind === "course") {
    const existing = await Lesson.find({ itemId: id }).lean();
    const keep = new Set<string>();
    for (const [order, r] of lessons.rows.entries()) {
      const match = existing.find((e) => e.module === r.module && e.title === r.title && !keep.has(String(e._id)));
      if (match) {
        keep.add(String(match._id));
        await Lesson.updateOne({ _id: match._id }, { videoUrl: r.videoUrl ?? null, minutes: r.minutes ?? null, order });
      } else {
        const c = await Lesson.create({ itemId: id, ...r, order });
        keep.add(String(c._id));
      }
    }
    const drop = existing.filter((e) => !keep.has(String(e._id))).map((e) => e._id);
    if (drop.length) { await Lesson.deleteMany({ _id: { $in: drop } }); await Progress.deleteMany({ lessonId: { $in: drop } }); }
    await LiveSession.deleteMany({ itemId: id });
    if (sessions.rows.length) await LiveSession.insertMany(sessions.rows.map((s) => ({ itemId: id, ...s })));
  }
  if (launchUrl || instructions) await ItemAccess.updateOne({ itemId: id }, { launchUrl: launchUrl ?? undefined, instructions: instructions || undefined }, { upsert: true });
  else await ItemAccess.deleteOne({ itemId: id });

  await audit({ action: "content.update", actorId: user.id, targetType: item.kind, targetId: id, meta: { lessons: lessons.rows.length, sessions: sessions.rows.length } });
  revalidatePath("/account", "layout");
  return { ok: true, message: "Content saved." };
}

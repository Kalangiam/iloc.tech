"use server";

import { revalidatePath } from "next/cache";
import { connectDb } from "@/server/db/connect";
import { Entitlement } from "@/server/db/models/commerce";
import { Lesson, Progress } from "@/server/db/models/learning";
import { requireUser } from "@/server/auth/guards";

/** Mark a lesson done/undone. Only for lessons of a course the user actually owns. */
export async function setLessonDone(lessonId: string, done: boolean): Promise<void> {
  const user = await requireUser("/account/courses");
  if (!/^[a-f0-9]{24}$/.test(lessonId)) return;
  await connectDb();
  const lesson = await Lesson.findById(lessonId).lean();
  if (!lesson || !(await Entitlement.exists({ userId: user.id, itemId: lesson.itemId, status: "active" }))) return;
  if (done) await Progress.updateOne({ userId: user.id, lessonId }, { $setOnInsert: { userId: user.id, itemId: lesson.itemId, lessonId, completedAt: new Date() } }, { upsert: true });
  else await Progress.deleteOne({ userId: user.id, lessonId });
  revalidatePath("/account/courses", "layout");
}

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { connectDb } from "@/server/db/connect";
import { CatalogItem } from "@/server/db/models/catalog-item";
import { Category } from "@/server/db/models/category";
import { Enquiry } from "@/server/db/models/enquiry";
import { Session, User } from "@/server/db/models/auth";
import { requirePermission } from "@/server/auth/guards";
import { audit } from "@/server/security/audit";
import { KEY_RE, getStorage, sniffImage } from "@/server/storage";
import { categorySchema, itemSchema, lines, slugify } from "@/lib/validation/catalog";
import { fieldErrorsFrom, type ActionState } from "@/lib/validation/auth";
import { roles } from "@/lib/roles";

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const MAX_IMAGES = 8;
const bad = (fieldErrors: Record<string, string>, message = "Please correct the highlighted fields."): ActionState => ({ ok: false, message, fieldErrors });
const str = (f: FormData, k: string) => String(f.get(k) ?? "");
const bust = () => revalidatePath("/", "layout");
const keyOf = (url: string) => url.replace(/^\/media\//, "");

/** Create or update a catalogue item (product, agent or course). */
export async function saveItem(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await requirePermission("catalog:write");
  const id = str(form, "id");
  const parsed = itemSchema.safeParse({
    kind: str(form, "kind"),
    title: str(form, "title"),
    slug: str(form, "slug"),
    summary: str(form, "summary"),
    description: str(form, "description"),
    category: str(form, "category"),
    status: str(form, "status"),
    purchaseModel: str(form, "purchaseModel"),
    publishStatus: str(form, "publishStatus"),
    featured: form.get("featured") === "on",
    demoUrl: str(form, "demoUrl"),
    videoUrl: str(form, "videoUrl"),
    agentMode: str(form, "agentMode") || undefined,
    courseType: str(form, "courseType") || undefined,
    instructor: str(form, "instructor") || undefined,
    duration: str(form, "duration") || undefined,
    level: str(form, "level") || undefined,
  });
  if (!parsed.success) return bad(fieldErrorsFrom(parsed.error));
  const v = parsed.data;
  await connectDb();

  if (!(await Category.exists({ kind: v.kind, slug: v.category }))) return bad({ category: "Choose a category" });

  // Plans: up to three rows. Prices are entered in rupees and stored as integer paise.
  const plans = [];
  for (const i of [1, 2, 3]) {
    const name = str(form, `plan${i}_name`).trim();
    if (!name) continue;
    const priceText = str(form, `plan${i}_price`).trim();
    const discountText = str(form, `plan${i}_discount`).trim();
    const p = z.object({ price: z.coerce.number().min(0).max(100_000_000), discount: z.coerce.number().min(0).optional() })
      .safeParse({ price: priceText === "" ? NaN : priceText, discount: discountText === "" ? undefined : discountText });
    if (!p.success) return bad({ [`plan${i}_price`]: "Enter a price in rupees" });
    if (p.data.discount != null && p.data.discount >= p.data.price) return bad({ [`plan${i}_discount`]: "Discounted price must be lower than the price" });
    const interval = str(form, `plan${i}_interval`);
    plans.push({
      name: name.slice(0, 80),
      description: str(form, `plan${i}_desc`).trim().slice(0, 300) || undefined,
      prices: [{
        currency: "INR" as const,
        amountMinor: Math.round(p.data.price * 100),
        discountedMinor: p.data.discount != null ? Math.round(p.data.discount * 100) : undefined,
        interval: interval === "month" || interval === "year" ? interval : undefined,
      }],
      features: lines(form.get(`plan${i}_features`), 15),
    });
  }

  const details = {
    modules: lines(form.get("modules")),
    technologies: lines(form.get("technologies")),
    requirements: lines(form.get("requirements")),
    outcomes: lines(form.get("outcomes")),
    prerequisites: lines(form.get("prerequisites")),
    licensing: str(form, "licensing").trim().slice(0, 3000),
    installation: str(form, "installation").trim().slice(0, 3000),
    support: str(form, "support").trim().slice(0, 3000),
    faqs: lines(form.get("faqs")).flatMap((l) => { const [q, ...a] = l.split("|"); return q.trim() && a.join("|").trim() ? [{ q: q.trim(), a: a.join("|").trim() }] : []; }),
    curriculum: lines(form.get("curriculum")).flatMap((l) => { const [t, rest = ""] = l.split(":"); return t.trim() ? [{ title: t.trim(), lessons: rest.split(";").map((x) => x.trim()).filter(Boolean) }] : []; }),
  };

  const doc = id ? await CatalogItem.findById(id) : new CatalogItem();
  if (!doc) return { ok: false, message: "This item no longer exists." };
  if (id && doc.kind !== v.kind) return { ok: false, message: "An item's type cannot be changed." };

  // Images: keep only URLs this item already owns (the client cannot inject arbitrary URLs), then append validated uploads.
  const owned = new Set(doc.images.map((i) => i.url));
  const kept = form.getAll("keepImages").map(String).filter((u) => owned.has(u));
  const uploads = form.getAll("newImages").filter((f): f is File => f instanceof File && f.size > 0);
  if (kept.length + uploads.length > MAX_IMAGES) return bad({ newImages: `At most ${MAX_IMAGES} images per item` });
  const storage = getStorage();
  const added: string[] = [];
  try {
    for (const f of uploads) {
      if (f.size > MAX_IMAGE_BYTES) throw new Error(`${f.name}: larger than 3 MB`);
      const buf = Buffer.from(await f.arrayBuffer());
      const ext = sniffImage(buf);
      if (!ext) throw new Error(`${f.name}: only PNG, JPEG or WebP images are accepted`);
      added.push(storage.publicUrl(await storage.put(buf, ext)));
    }
  } catch (e) {
    await Promise.all(added.map((u) => storage.remove(keyOf(u))));
    return bad({ newImages: e instanceof Error ? e.message : "Upload failed" });
  }
  const removed = doc.images.map((i) => i.url).filter((u) => !kept.includes(u));

  doc.set({
    ...v,
    slug: v.slug || slugify(v.title),
    demoUrl: v.demoUrl || undefined,
    videoUrl: v.videoUrl || undefined,
    // kind-specific fields only apply to their kind
    agentMode: v.kind === "agent" ? v.agentMode : undefined,
    courseType: v.kind === "course" ? v.courseType : undefined,
    instructor: v.kind === "course" ? v.instructor : undefined,
    duration: v.kind === "course" ? v.duration : undefined,
    level: v.kind === "course" ? v.level : undefined,
    features: lines(form.get("features")),
    plans,
    details,
    images: [...kept, ...added].map((url) => ({ url, alt: v.title })),
  });
  if (v.kind === "agent" && !doc.agentMode) doc.agentMode = "demo"; // safest default: never imply production-ready

  try {
    await doc.save();
  } catch (e) {
    await Promise.all(added.map((u) => storage.remove(keyOf(u))));
    if ((e as { code?: number }).code === 11000) return bad({ slug: "Another item already uses this URL slug" });
    throw e;
  }
  await Promise.all(removed.map((u) => KEY_RE.test(keyOf(u)) ? storage.remove(keyOf(u)) : undefined));
  await audit({ action: id ? "catalog.update" : "catalog.create", actorId: user.id, targetType: v.kind, targetId: String(doc._id), meta: { slug: doc.slug, publishStatus: v.publishStatus } });
  bust();
  if (!id) redirect(`/admin/catalog/${doc._id}?created=1`);
  return { ok: true, message: "Saved." };
}

/** Quick publish / unpublish / archive from the list. */
export async function setPublishStatus(id: string, status: "draft" | "published" | "archived"): Promise<void> {
  const user = await requirePermission("catalog:write");
  if (!["draft", "published", "archived"].includes(status)) return;
  await connectDb();
  const doc = await CatalogItem.findByIdAndUpdate(id, { publishStatus: status });
  if (doc) await audit({ action: `catalog.${status}`, actorId: user.id, targetType: doc.kind, targetId: id, meta: { slug: doc.slug } });
  bust();
}

export async function createCategory(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await requirePermission("catalog:write");
  const parsed = categorySchema.safeParse({ kind: str(form, "kind"), name: str(form, "name"), slug: str(form, "slug") });
  if (!parsed.success) return bad(fieldErrorsFrom(parsed.error));
  await connectDb();
  const slug = parsed.data.slug || slugify(parsed.data.name);
  if (!slug) return bad({ name: "Enter a valid name" });
  const order = await Category.countDocuments({ kind: parsed.data.kind });
  try {
    await Category.create({ ...parsed.data, slug, order });
  } catch (e) {
    if ((e as { code?: number }).code === 11000) return bad({ slug: "This category already exists" });
    throw e;
  }
  await audit({ action: "category.create", actorId: user.id, targetType: "category", targetId: slug });
  bust();
  return { ok: true, message: "Category added." };
}

export async function deleteCategory(id: string): Promise<void> {
  const user = await requirePermission("catalog:write");
  await connectDb();
  const cat = await Category.findById(id);
  if (!cat) return;
  if (await CatalogItem.exists({ kind: cat.kind, category: cat.slug })) return; // in use: refuse silently, UI hides the button
  await cat.deleteOne();
  await audit({ action: "category.delete", actorId: user.id, targetType: "category", targetId: cat.slug });
  bust();
}

export async function setEnquiryStatus(id: string, status: "new" | "in_progress" | "closed"): Promise<void> {
  const user = await requirePermission("enquiries:manage");
  if (!["new", "in_progress", "closed"].includes(status)) return;
  await connectDb();
  await Enquiry.updateOne({ _id: id }, { status });
  await audit({ action: "enquiry.status", actorId: user.id, targetType: "enquiry", targetId: id, meta: { status } });
  revalidatePath("/admin/enquiries");
}

/** Owner-only. Cannot change your own account (prevents locking out the last owner). Sessions are revoked so changes apply immediately. */
export async function setUserRole(id: string, role: string): Promise<void> {
  const actor = await requirePermission("users:manage");
  if (!(roles as readonly string[]).includes(role) || id === actor.id) return;
  await connectDb();
  await User.updateOne({ _id: id }, { role });
  await Session.deleteMany({ userId: id });
  await audit({ action: "user.role", actorId: actor.id, targetType: "user", targetId: id, meta: { role } });
  revalidatePath("/admin/users");
}

export async function setUserStatus(id: string, status: "active" | "disabled"): Promise<void> {
  const actor = await requirePermission("users:manage");
  if (!["active", "disabled"].includes(status) || id === actor.id) return;
  await connectDb();
  await User.updateOne({ _id: id }, { status });
  if (status === "disabled") await Session.deleteMany({ userId: id });
  await audit({ action: `user.${status}`, actorId: actor.id, targetType: "user", targetId: id });
  revalidatePath("/admin/users");
}

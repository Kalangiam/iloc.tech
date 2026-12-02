"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { connectDb } from "@/server/db/connect";
import { Coupon, Review, SiteSettings } from "@/server/db/models/site";
import { CatalogItem } from "@/server/db/models/catalog-item";
import { requirePermission } from "@/server/auth/guards";
import { audit } from "@/server/security/audit";
import { KEY_RE, getStorage, sniffImage } from "@/server/storage";
import { fieldErrorsFrom, type ActionState } from "@/lib/validation/auth";

const MAX_PHOTO_BYTES = 3 * 1024 * 1024;
const MAX_FOUNDERS = 4;
const bad = (fieldErrors: Record<string, string>, message = "Please correct the highlighted fields."): ActionState => ({ ok: false, message, fieldErrors });
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const bust = () => revalidatePath("/", "layout");
const keyOf = (url: string) => url.replace(/^\/media\//, "");

/** http(s) only: rejects javascript:, data: etc. Empty is allowed (means "not set"). */
const optionalUrl = z.string().max(300).refine((v) => {
  if (!v) return true;
  try { return ["http:", "https:"].includes(new URL(v).protocol); } catch { return false; }
}, "Enter a full http(s) URL");

const settingsSchema = z.object({
  email: z.string().max(200).refine((v) => !v || z.string().email().safeParse(v).success, "Enter a valid email"),
  phone: z.string().max(30).regex(/^[+0-9 ()-]*$/, "Digits, spaces, + ( ) - only"),
  address: z.string().max(400),
  linkedin: optionalUrl, instagram: optionalUrl, youtube: optionalUrl, x: optionalUrl, github: optionalUrl,
  heroHeadline: z.string().max(120), heroText: z.string().max(400), ctaHeadline: z.string().max(120),
});

/** Single settings document: contact, social links, founders and homepage text. */
export async function saveSettings(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await requirePermission("settings:write");
  const parsed = settingsSchema.safeParse(Object.fromEntries(
    ["email", "phone", "address", "linkedin", "instagram", "youtube", "x", "github", "heroHeadline", "heroText", "ctaHeadline"].map((k) => [k, str(form, k)]),
  ));
  if (!parsed.success) return bad(fieldErrorsFrom(parsed.error));
  const v = parsed.data;
  await connectDb();

  const existing = await SiteSettings.findOne({ key: "main" });
  const owned = new Set((existing?.founders ?? []).map((f) => f.photoUrl).filter(Boolean) as string[]);
  const storage = getStorage();
  const added: string[] = [];
  const founders: { name: string; role: string; bio?: string; photoUrl?: string }[] = [];
  try {
    for (let i = 0; i < MAX_FOUNDERS; i++) {
      const name = str(form, `f${i}_name`);
      if (!name) continue;
      if (name.length > 120) return bad({ [`f${i}_name`]: "Too long" });
      let photoUrl: string | undefined;
      const keep = str(form, `f${i}_keepPhoto`);
      if (keep && owned.has(keep) && form.get(`f${i}_removePhoto`) !== "on") photoUrl = keep;
      const file = form.get(`f${i}_photo`);
      if (file instanceof File && file.size > 0) {
        if (file.size > MAX_PHOTO_BYTES) throw new Error(`f${i}_photo|Larger than 3 MB`);
        const buf = Buffer.from(await file.arrayBuffer());
        const ext = sniffImage(buf);
        if (!ext) throw new Error(`f${i}_photo|Only PNG, JPEG or WebP images are accepted`);
        photoUrl = storage.publicUrl(await storage.put(buf, ext));
        added.push(photoUrl);
      }
      founders.push({ name, role: str(form, `f${i}_role`).slice(0, 120) || "Founder", bio: str(form, `f${i}_bio`).slice(0, 1200) || undefined, photoUrl });
    }
  } catch (e) {
    await Promise.all(added.map((u) => storage.remove(keyOf(u))));
    const [field, message] = (e instanceof Error ? e.message : "").split("|");
    return message ? bad({ [field]: message }) : bad({}, "Upload failed.");
  }

  const doc = existing ?? new SiteSettings({ key: "main" });
  const kept = new Set(founders.map((f) => f.photoUrl));
  const removed = [...owned].filter((u) => !kept.has(u));
  doc.set({
    contact: { email: v.email, phone: v.phone, address: v.address },
    social: { linkedin: v.linkedin, instagram: v.instagram, youtube: v.youtube, x: v.x, github: v.github },
    homepage: { heroHeadline: v.heroHeadline, heroText: v.heroText, ctaHeadline: v.ctaHeadline },
    founders: founders.length ? founders : undefined,
  });
  try {
    await doc.save();
  } catch (e) {
    await Promise.all(added.map((u) => storage.remove(keyOf(u))));
    throw e;
  }
  await Promise.all(removed.map((u) => (KEY_RE.test(keyOf(u)) ? storage.remove(keyOf(u)) : undefined)));
  await audit({ action: "settings.update", actorId: user.id, targetType: "settings", targetId: "main" });
  bust();
  return { ok: true, message: "Settings saved." };
}

const reviewSchema = z.object({
  authorName: z.string().min(1, "Required").max(120),
  authorRole: z.string().max(160),
  rating: z.string().regex(/^[1-5]?$/, "Choose 1 to 5"),
  body: z.string().min(10, "At least 10 characters").max(1000),
  item: z.string().max(120),
});

/** Admin-curated testimonials. There is no public submission, so reviews cannot be faked by visitors. */
export async function saveReview(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await requirePermission("reviews:manage");
  const parsed = reviewSchema.safeParse(Object.fromEntries(["authorName", "authorRole", "rating", "body", "item"].map((k) => [k, str(form, k)])));
  if (!parsed.success) return bad(fieldErrorsFrom(parsed.error));
  const v = parsed.data;
  await connectDb();
  let itemKind: "product" | "agent" | "course" | undefined;
  let itemSlug: string | undefined;
  if (v.item) {
    const [kind, slug] = v.item.split(":");
    if (kind !== "product" && kind !== "agent" && kind !== "course") return bad({ item: "Choose an existing item" });
    if (!(await CatalogItem.exists({ kind, slug }))) return bad({ item: "Choose an existing item" });
    itemKind = kind; itemSlug = slug;
  }
  const doc = await Review.create({
    authorName: v.authorName, authorRole: v.authorRole || undefined, rating: v.rating ? Number(v.rating) : undefined,
    body: v.body, itemKind, itemSlug, status: "approved", showOnHome: form.get("showOnHome") === "on",
  });
  await audit({ action: "review.create", actorId: user.id, targetType: "review", targetId: String(doc._id) });
  bust();
  return { ok: true, message: "Review added." };
}

export async function updateReview(id: string, patch: { status?: "approved" | "hidden"; showOnHome?: boolean }): Promise<void> {
  const user = await requirePermission("reviews:manage");
  const set: Record<string, unknown> = {};
  if (patch.status === "approved" || patch.status === "hidden") set.status = patch.status;
  if (typeof patch.showOnHome === "boolean") set.showOnHome = patch.showOnHome;
  if (!Object.keys(set).length) return;
  await connectDb();
  await Review.updateOne({ _id: id }, set);
  await audit({ action: "review.update", actorId: user.id, targetType: "review", targetId: id, meta: set });
  bust();
}

export async function deleteReview(id: string): Promise<void> {
  const user = await requirePermission("reviews:manage");
  await connectDb();
  await Review.deleteOne({ _id: id });
  await audit({ action: "review.delete", actorId: user.id, targetType: "review", targetId: id });
  bust();
}

const couponSchema = z.object({
  code: z.string().toUpperCase().regex(/^[A-Z0-9_-]{3,32}$/, "3-32 letters, digits, - or _"),
  type: z.enum(["percent", "fixed"]),
  value: z.coerce.number().positive("Enter a positive value"),
  minOrder: z.string(), maxDiscount: z.string(), usageLimit: z.string(), startsAt: z.string(), expiresAt: z.string(),
});

const rupeesToPaise = (s: string) => (s === "" ? undefined : Math.round(Number(s) * 100));

export async function saveCoupon(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await requirePermission("coupons:manage");
  const parsed = couponSchema.safeParse(Object.fromEntries(["code", "type", "value", "minOrder", "maxDiscount", "usageLimit", "startsAt", "expiresAt"].map((k) => [k, str(form, k)])));
  if (!parsed.success) return bad(fieldErrorsFrom(parsed.error));
  const v = parsed.data;
  const errors: Record<string, string> = {};
  const money = (k: "minOrder" | "maxDiscount") => {
    const n = v[k] === "" ? undefined : Number(v[k]);
    if (n !== undefined && (!Number.isFinite(n) || n < 0)) errors[k] = "Enter an amount in rupees";
    return rupeesToPaise(v[k]);
  };
  const minOrderMinor = money("minOrder");
  const maxDiscountMinor = money("maxDiscount");
  let value: number;
  if (v.type === "percent") {
    value = v.value;
    if (!Number.isInteger(value) || value < 1 || value > 100) errors.value = "Percent must be a whole number from 1 to 100";
  } else {
    value = Math.round(v.value * 100);
  }
  const usageLimit = v.usageLimit === "" ? undefined : Number(v.usageLimit);
  if (usageLimit !== undefined && (!Number.isInteger(usageLimit) || usageLimit < 1)) errors.usageLimit = "Whole number, 1 or more";
  const startsAt = v.startsAt ? new Date(v.startsAt) : undefined;
  const expiresAt = v.expiresAt ? new Date(`${v.expiresAt}T23:59:59`) : undefined;
  if (startsAt && isNaN(+startsAt)) errors.startsAt = "Invalid date";
  if (expiresAt && isNaN(+expiresAt)) errors.expiresAt = "Invalid date";
  if (startsAt && expiresAt && expiresAt < startsAt) errors.expiresAt = "Must be after the start date";
  if (Object.keys(errors).length) return bad(errors);

  await connectDb();
  try {
    await Coupon.create({ code: v.code, type: v.type, value, minOrderMinor, maxDiscountMinor, usageLimit, startsAt, expiresAt, active: true });
  } catch (e) {
    if ((e as { code?: number }).code === 11000) return bad({ code: "This code already exists" });
    throw e;
  }
  await audit({ action: "coupon.create", actorId: user.id, targetType: "coupon", targetId: v.code });
  revalidatePath("/admin/coupons");
  return { ok: true, message: "Coupon created." };
}

export async function setCouponActive(id: string, active: boolean): Promise<void> {
  const user = await requirePermission("coupons:manage");
  await connectDb();
  await Coupon.updateOne({ _id: id }, { active: !!active });
  await audit({ action: active ? "coupon.activate" : "coupon.deactivate", actorId: user.id, targetType: "coupon", targetId: id });
  revalidatePath("/admin/coupons");
}

/** Used coupons are kept (deactivate instead) so past orders stay explainable. */
export async function deleteCoupon(id: string): Promise<void> {
  const user = await requirePermission("coupons:manage");
  await connectDb();
  const c = await Coupon.findById(id);
  if (!c || c.usedCount > 0) return;
  await c.deleteOne();
  await audit({ action: "coupon.delete", actorId: user.id, targetType: "coupon", targetId: c.code });
  revalidatePath("/admin/coupons");
}

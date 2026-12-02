import "server-only";
import { connectDb } from "@/server/db/connect";
import { CatalogItem } from "@/server/db/models/catalog-item";
import { Category } from "@/server/db/models/category";
import { Enquiry } from "@/server/db/models/enquiry";
import { AuditLog, User } from "@/server/db/models/auth";
import type { CatalogKind } from "@/server/catalog/types";

/** Admin reads. Callers must have passed requirePermission() first; these do no authorization themselves. */

export async function adminCounts() {
  await connectDb();
  const [items, enquiriesNew, users] = await Promise.all([
    CatalogItem.aggregate<{ _id: { kind: string; publishStatus: string }; n: number }>([{ $group: { _id: { kind: "$kind", publishStatus: "$publishStatus" }, n: { $sum: 1 } } }]),
    Enquiry.countDocuments({ status: "new" }),
    User.countDocuments(),
  ]);
  return { items, enquiriesNew, users };
}

export async function adminListItems(kind: CatalogKind) {
  await connectDb();
  const [rows, cats] = await Promise.all([
    CatalogItem.find({ kind }).sort({ updatedAt: -1 }).limit(300).select("title slug category status publishStatus featured sample updatedAt").lean(),
    Category.find({ kind }).lean(),
  ]);
  const names = new Map(cats.map((c) => [c.slug, c.name]));
  return rows.map((r) => ({
    id: String(r._id), title: r.title, slug: r.slug, category: names.get(r.category) ?? r.category,
    status: r.status, publishStatus: r.publishStatus, featured: r.featured, sample: r.sample, updatedAt: r.updatedAt.toISOString(),
  }));
}

export async function adminGetItem(id: string) {
  if (!/^[a-f0-9]{24}$/.test(id)) return null;
  await connectDb();
  const doc = await CatalogItem.findById(id).lean();
  if (!doc) return null;
  return JSON.parse(JSON.stringify(doc)) as Omit<typeof doc, "_id"> & { _id: string };
}

export async function adminCategories(kind?: CatalogKind) {
  await connectDb();
  const [cats, usage] = await Promise.all([
    Category.find(kind ? { kind } : {}).sort({ kind: 1, order: 1 }).lean(),
    CatalogItem.aggregate<{ _id: { kind: string; category: string }; n: number }>([{ $group: { _id: { kind: "$kind", category: "$category" }, n: { $sum: 1 } } }]),
  ]);
  const used = new Map(usage.map((u) => [`${u._id.kind}:${u._id.category}`, u.n]));
  return cats.map((c) => ({ id: String(c._id), kind: c.kind, slug: c.slug, name: c.name, items: used.get(`${c.kind}:${c.slug}`) ?? 0 }));
}

export async function adminEnquiries() {
  await connectDb();
  const rows = await Enquiry.find().sort({ createdAt: -1 }).limit(200).select("-ipHash").lean();
  return rows.map((r) => ({ ...r, _id: String(r._id), createdAt: r.createdAt.toISOString() }));
}

export async function adminUsers() {
  await connectDb();
  const rows = await User.find().sort({ createdAt: -1 }).limit(200).lean();
  return rows.map((u) => ({ id: String(u._id), name: u.name, email: u.email, role: u.role, status: u.status, verified: Boolean(u.emailVerifiedAt), createdAt: u.createdAt.toISOString() }));
}

export async function adminAudit() {
  await connectDb();
  const rows = await AuditLog.find().sort({ createdAt: -1 }).limit(150).lean();
  const actors = await User.find({ _id: { $in: rows.map((r) => r.actorId).filter(Boolean) } }).select("email").lean();
  const email = new Map(actors.map((a) => [String(a._id), a.email]));
  return rows.map((r) => ({ id: String(r._id), action: r.action, actor: r.actorId ? email.get(String(r.actorId)) ?? "deleted user" : "—", target: [r.targetType, r.targetId].filter(Boolean).join(" "), at: r.createdAt.toISOString() }));
}

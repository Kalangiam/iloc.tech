import "server-only";
import { connectDb } from "@/server/db/connect";
import { CatalogItem } from "@/server/db/models/catalog-item";
import { Entitlement } from "@/server/db/models/commerce";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/server/auth/session";

/**
 * Gate for all purchased content. Returns the item only if the user holds an ACTIVE entitlement
 * (created solely by verified payment), or is catalogue staff previewing. Everything else gets null,
 * which callers turn into a 404 so content existence is not revealed.
 */
export async function getEntitledItem(user: SessionUser, kind: "product" | "agent" | "course", slug: string) {
  await connectDb();
  const item = await CatalogItem.findOne({ kind, slug }).lean();
  if (!item) return null;
  const staff = can(user.role, "catalog:write");
  if (!staff && !(await Entitlement.exists({ userId: user.id, itemId: item._id, status: "active" }))) return null;
  return { item, preview: staff };
}

export async function listEntitled(userId: string, kind: "product" | "agent" | "course") {
  await connectDb();
  const ents = await Entitlement.find({ userId, kind, status: "active" }).sort({ createdAt: -1 }).lean();
  const items = await CatalogItem.find({ _id: { $in: ents.map((e) => e.itemId) } }).lean();
  return ents.flatMap((e) => { const item = items.find((i) => String(i._id) === String(e.itemId)); return item ? [{ ent: e, item }] : []; });
}

import type { CatalogCard, CatalogKind } from "./types";
import { devFixtures } from "./dev-fixtures";

/** True only while running locally without a database. Never true in production. */
export const usingSampleData = process.env.NODE_ENV !== "production" && !process.env.MONGODB_URI;

/**
 * Single entry point for catalogue reads. Phase 3 replaces the body with Mongoose
 * queries; callers and components stay unchanged. In production with no data
 * source it returns [] so the UI shows honest empty states.
 */
export async function listFeatured(kind: CatalogKind, limit = 3): Promise<CatalogCard[]> {
  if (!usingSampleData) return [];
  return devFixtures.filter((i) => i.kind === kind).slice(0, limit);
}

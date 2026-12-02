import "server-only";
import type { QueryFilter } from "mongoose";
import { connectDb, hasDatabase } from "@/server/db/connect";
import { CatalogItem, type CatalogItemDoc } from "@/server/db/models/catalog-item";
import { Category } from "@/server/db/models/category";
import type {
  CatalogCard,
  CatalogDetail,
  CatalogKind,
  CategoryInfo,
  CurriculumModule,
  Faq,
  ListQuery,
  ListResult,
  Price,
} from "./types";

/**
 * Single entry point for catalogue reads. Components never touch Mongoose.
 * With no MONGODB_URI configured every function returns an empty result
 * (the UI renders honest empty states); a configured-but-unreachable database throws.
 */

type Lean = CatalogItemDoc & { _id: unknown; createdAt: Date; updatedAt: Date };

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v : null);

function bestPrice(doc: Lean): Price | null {
  const all = doc.plans.flatMap((p) => p.prices as Price[]).filter((p) => p.currency === "INR");
  if (!all.length) return null;
  return all.reduce((a, b) => ((b.discountedMinor ?? b.amountMinor) < (a.discountedMinor ?? a.amountMinor) ? b : a));
}

function toCard(doc: Lean, categories: Map<string, string>): CatalogCard {
  const price = bestPrice(doc);
  return {
    id: String(doc._id),
    kind: doc.kind,
    slug: doc.slug,
    title: doc.title,
    summary: doc.summary,
    category: categories.get(`${doc.kind}:${doc.category}`) ?? doc.category,
    imageUrl: doc.images[0]?.url ?? null,
    features: doc.features,
    status: doc.status,
    purchaseModel: doc.purchaseModel,
    price: price && {
      currency: price.currency,
      amountMinor: price.amountMinor,
      discountedMinor: price.discountedMinor ?? undefined,
      interval: price.interval ?? undefined,
    },
    hasDemo: Boolean(doc.demoUrl),
    sample: doc.sample,
    featured: doc.featured,
    agentMode: doc.agentMode ?? undefined,
    courseType: doc.courseType ?? undefined,
    instructor: doc.instructor ?? undefined,
    duration: doc.duration ?? undefined,
    level: doc.level ?? undefined,
  };
}

async function categoryRows(kind: CatalogKind) {
  return Category.find({ kind }).sort({ order: 1 }).lean();
}
const nameMap = (rows: { kind: string; slug: string; name: string }[]) =>
  new Map(rows.map((c) => [`${c.kind}:${c.slug}`, c.name]));

export async function listCategories(kind: CatalogKind): Promise<CategoryInfo[]> {
  if (!hasDatabase) return [];
  await connectDb();
  return (await categoryRows(kind)).map((c) => ({ slug: c.slug, name: c.name }));
}

export async function listItems(q: ListQuery): Promise<ListResult> {
  if (!hasDatabase) return { items: [], total: 0, page: 1, pages: 1 };
  await connectDb();

  const filter: QueryFilter<CatalogItemDoc> = { kind: q.kind, publishStatus: "published" };
  if (q.category && /^[a-z0-9-]+$/.test(q.category)) filter.category = q.category;
  if (q.available) filter.status = "available";
  if (q.courseType) filter.courseType = q.courseType;
  if (q.q) {
    const rx = new RegExp(escapeRegex(q.q.slice(0, 80)), "i");
    filter.$or = [{ title: rx }, { summary: rx }, { features: rx }];
  }
  if (q.minPrice != null || q.maxPrice != null) {
    filter.startingPriceMinor = {
      ...(q.minPrice != null && { $gte: Math.round(q.minPrice * 100) }),
      ...(q.maxPrice != null && { $lte: Math.round(q.maxPrice * 100) }),
    };
  }

  const sorts = {
    newest: { createdAt: -1 },
    popular: { popularity: -1, createdAt: -1 },
    "price-asc": { startingPriceMinor: 1 },
    "price-desc": { startingPriceMinor: -1 },
  } as const;

  const pageSize = Math.min(q.pageSize ?? 12, 48);
  const total = await CatalogItem.countDocuments(filter);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(q.page ?? 1, 1), pages);
  const [docs, cats] = await Promise.all([
    CatalogItem.find(filter)
      .sort({ ...sorts[q.sort ?? "newest"], featured: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean<Lean[]>(),
    categoryRows(q.kind),
  ]);
  const names = nameMap(cats);
  return { items: docs.map((d) => toCard(d, names)), total, page, pages };
}

export async function listFeatured(kind: CatalogKind, limit = 3): Promise<CatalogCard[]> {
  if (!hasDatabase) return [];
  await connectDb();
  const [docs, cats] = await Promise.all([
    CatalogItem.find({ kind, publishStatus: "published" })
      .sort({ featured: -1, popularity: -1, createdAt: -1 })
      .limit(limit)
      .lean<Lean[]>(),
    categoryRows(kind),
  ]);
  const names = nameMap(cats);
  return docs.map((d) => toCard(d, names));
}

export async function getItem(kind: CatalogKind, slug: string): Promise<CatalogDetail | null> {
  if (!hasDatabase || !/^[a-z0-9-]+$/.test(slug)) return null;
  await connectDb();
  const doc = await CatalogItem.findOne({ kind, slug, publishStatus: "published" }).lean<Lean>();
  if (!doc) return null;
  const names = nameMap(await categoryRows(kind));
  const d = (doc.details ?? {}) as Record<string, unknown>;
  const faqs: Faq[] = Array.isArray(d.faqs)
    ? d.faqs.flatMap((f) => (f && typeof f.q === "string" && typeof f.a === "string" ? [{ q: f.q, a: f.a }] : []))
    : [];
  const curriculum: CurriculumModule[] = Array.isArray(d.curriculum)
    ? d.curriculum.flatMap((m) => (m && typeof m.title === "string" ? [{ title: m.title, lessons: strArr(m.lessons) }] : []))
    : [];
  return {
    ...toCard(doc, names),
    description: doc.description,
    images: doc.images.map((i) => ({ url: i.url, alt: i.alt ?? "" })),
    videoUrl: doc.videoUrl ?? null,
    demoUrl: doc.demoUrl ?? null,
    plans: doc.plans.map((p) => ({
      name: p.name,
      description: p.description ?? undefined,
      prices: p.prices as Price[],
      features: p.features,
    })),
    modules: strArr(d.modules),
    technologies: strArr(d.technologies),
    requirements: strArr(d.requirements),
    licensing: str(d.licensing),
    installation: str(d.installation),
    support: str(d.support),
    faqs,
    curriculum,
    outcomes: strArr(d.outcomes),
    prerequisites: strArr(d.prerequisites),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export async function listSlugs(): Promise<{ kind: CatalogKind; slug: string; updatedAt: Date }[]> {
  if (!hasDatabase) return [];
  await connectDb();
  return CatalogItem.find({ publishStatus: "published" })
    .select("kind slug updatedAt")
    .lean<{ kind: CatalogKind; slug: string; updatedAt: Date }[]>();
}

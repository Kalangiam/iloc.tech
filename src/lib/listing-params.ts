import { sortOptions, type CourseType, type ListQuery, type SortOption } from "@/server/catalog/types";

export type RawParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const num = (v: string | undefined) => {
  if (!v) return undefined;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n < 1e9 ? n : undefined;
};
const courseTypes: CourseType[] = ["recorded", "live", "masterclass", "workshop", "cohort"];

/** Parse + whitelist URL params. Everything is validated; nothing user-supplied reaches a query raw. */
export function parseListing(raw: RawParams): Omit<ListQuery, "kind"> {
  const sort = first(raw.sort);
  const type = first(raw.type);
  const category = first(raw.category);
  return {
    q: first(raw.q)?.trim().slice(0, 80) || undefined,
    category: category && /^[a-z0-9-]+$/.test(category) ? category : undefined,
    sort: sortOptions.includes(sort as SortOption) ? (sort as SortOption) : "newest",
    available: first(raw.available) === "1",
    courseType: courseTypes.includes(type as CourseType) ? (type as CourseType) : undefined,
    minPrice: num(first(raw.min)),
    maxPrice: num(first(raw.max)),
    page: Math.floor(num(first(raw.page)) ?? 1) || 1,
  };
}

/** Build a querystring from current params with overrides (undefined removes a key). */
export function withParams(raw: RawParams, overrides: Record<string, string | undefined>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...raw, ...overrides })) {
    const val = first(v as string | string[] | undefined);
    if (val) sp.set(k, val);
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}

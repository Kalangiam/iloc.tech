import "server-only";
import { connectDb, hasDatabase } from "@/server/db/connect";
import { Review, SiteSettings } from "@/server/db/models/site";
import { siteConfig, type SocialKey } from "@/config/site";
import type { CatalogKind } from "@/server/catalog/types";

export type Founder = { name: string; role: string; bio: string | null; photoUrl: string | null };
export type SiteSettingsView = {
  contact: { phone: string | null; email: string | null; address: string | null };
  social: Record<SocialKey, string | null>;
  founders: Founder[];
  homepage: { heroHeadline: string; heroText: string; ctaHeadline: string };
};

export const homepageDefaults = {
  heroHeadline: siteConfig.tagline,
  heroText:
    "Discover powerful software products, intelligent AI applications, and practical learning experiences built for the next generation of businesses and developers.",
  ctaHeadline: "Let's Build Something Extraordinary.",
};

const val = (v: string | null | undefined) => (v && v.trim() ? v.trim() : null);

/** Admin-edited values override the code defaults in config/site.ts. Missing/empty values fall back or stay hidden. */
export async function getSiteSettings(): Promise<SiteSettingsView> {
  const base: SiteSettingsView = {
    contact: { ...siteConfig.contact },
    social: { ...siteConfig.social },
    founders: siteConfig.founders.map((f) => ({ name: f.name, role: f.role, bio: f.bio, photoUrl: f.photo })),
    homepage: { ...homepageDefaults },
  };
  if (!hasDatabase) return base;
  await connectDb();
  const s = await SiteSettings.findOne({ key: "main" }).lean();
  if (!s) return base;
  return {
    contact: { phone: val(s.contact?.phone), email: val(s.contact?.email), address: val(s.contact?.address) },
    social: Object.fromEntries((Object.keys(base.social) as SocialKey[]).map((k) => [k, val(s.social?.[k])])) as Record<SocialKey, string | null>,
    founders: s.founders?.length ? s.founders.map((f) => ({ name: f.name, role: f.role || "Founder", bio: val(f.bio), photoUrl: val(f.photoUrl) })) : base.founders,
    homepage: {
      heroHeadline: val(s.homepage?.heroHeadline) ?? base.homepage.heroHeadline,
      heroText: val(s.homepage?.heroText) ?? base.homepage.heroText,
      ctaHeadline: val(s.homepage?.ctaHeadline) ?? base.homepage.ctaHeadline,
    },
  };
}

export type PublicReview = { id: string; authorName: string; authorRole: string | null; rating: number | null; body: string };

const toPublic = (r: { _id: unknown; authorName: string; authorRole?: string | null; rating?: number | null; body: string }): PublicReview => ({
  id: String(r._id), authorName: r.authorName, authorRole: val(r.authorRole), rating: r.rating ?? null, body: r.body,
});

export async function listItemReviews(kind: CatalogKind, slug: string): Promise<PublicReview[]> {
  if (!hasDatabase) return [];
  await connectDb();
  return (await Review.find({ status: "approved", itemKind: kind, itemSlug: slug }).sort({ createdAt: -1 }).limit(20).lean()).map(toPublic);
}

export async function listHomeTestimonials(limit = 3): Promise<PublicReview[]> {
  if (!hasDatabase) return [];
  await connectDb();
  return (await Review.find({ status: "approved", showOnHome: true }).sort({ createdAt: -1 }).limit(limit).lean()).map(toPublic);
}

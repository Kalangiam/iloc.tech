import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { listSlugs } from "@/server/catalog/service";

export const revalidate = 3600;
const base = { product: "/products", agent: "/agentbook", course: "/academy" } as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const statics = ["", "/products", "/agentbook", "/academy", "/services", "/about", "/contact"];
  const items = await listSlugs();
  return [
    ...statics.map((p) => ({ url: `${siteConfig.url}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...items.map((i) => ({ url: `${siteConfig.url}${base[i.kind]}/${i.slug}`, lastModified: i.updatedAt, changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}

import { z } from "zod";

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 100);

/** Parses a textarea into trimmed non-empty lines. */
export const lines = (v: FormDataEntryValue | null, max = 40): string[] =>
  String(v ?? "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean).slice(0, max).map((s) => s.slice(0, 300));

/** Only http(s) URLs: a `javascript:` URL in an href/iframe would be an XSS hole. */
const httpUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https?:\/\//i.test(v) && URL.canParse(v), "Enter a full http(s) URL");

const money = z.coerce.number().min(0).max(100_000_000);

export const planSchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(300).optional(),
  price: money,
  discount: money.optional(),
  interval: z.enum(["month", "year"]).optional(),
  features: z.array(z.string()).max(15),
});

export const itemSchema = z.object({
  kind: z.enum(["product", "agent", "course"]),
  title: z.string().trim().min(2, "Enter a title").max(140),
  slug: z.string().trim().max(100).refine((v) => v === "" || slug.test(v), "Use lowercase letters, numbers and hyphens"),
  summary: z.string().trim().min(10, "Write a short summary (10+ characters)").max(300),
  description: z.string().trim().max(10000),
  category: z.string().regex(slug, "Choose a category"),
  status: z.enum(["available", "beta", "coming_soon", "in_development"]),
  purchaseModel: z.enum(["one_time", "subscription", "license", "quotation", "contact"]),
  publishStatus: z.enum(["draft", "published", "archived"]),
  featured: z.boolean(),
  demoUrl: httpUrl,
  videoUrl: httpUrl,
  agentMode: z.enum(["demo", "external_link", "api_connected", "hosted"]).optional(),
  courseType: z.enum(["recorded", "live", "masterclass", "workshop", "cohort"]).optional(),
  instructor: z.string().trim().max(120).optional(),
  duration: z.string().trim().max(60).optional(),
  level: z.string().trim().max(60).optional(),
});

export type ItemInput = z.infer<typeof itemSchema>;

export const categorySchema = z.object({
  kind: z.enum(["product", "agent", "course"]),
  name: z.string().trim().min(2, "Enter a name").max(80),
  slug: z.string().trim().max(60).refine((v) => v === "" || slug.test(v), "Use lowercase letters, numbers and hyphens"),
});

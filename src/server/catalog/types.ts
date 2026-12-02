/**
 * Catalogue view types. UI components depend on these only, never on Mongoose documents.
 * (See docs/ARCHITECTURE.md §5.)
 */
export type CatalogKind = "product" | "agent" | "course";
export type PurchaseModel = "one_time" | "subscription" | "license" | "quotation" | "contact";
export type ItemStatus = "available" | "beta" | "coming_soon" | "in_development";
/** Agents only. A demo must never be presented as production-ready. */
export type AgentMode = "demo" | "external_link" | "api_connected" | "hosted";
export type CourseType = "recorded" | "live" | "masterclass" | "workshop" | "cohort";

export type Price = {
  currency: "INR" | "USD";
  /** Integer minor units (paise / cents). Never floats. */
  amountMinor: number;
  discountedMinor?: number;
  interval?: "month" | "year";
};

export type CatalogCard = {
  id: string;
  kind: CatalogKind;
  slug: string;
  title: string;
  summary: string;
  category: string;
  imageUrl: string | null;
  features: string[];
  status: ItemStatus;
  purchaseModel: PurchaseModel;
  price: Price | null;
  hasDemo: boolean;
  /** Layout/sample content, shown with a "Sample" badge. */
  sample: boolean;
  featured: boolean;
  agentMode?: AgentMode;
  courseType?: CourseType;
  instructor?: string;
  duration?: string;
  level?: string;
};

export type Plan = { name: string; description?: string; prices: Price[]; features: string[] };
export type Faq = { q: string; a: string };
export type CurriculumModule = { title: string; lessons: string[] };

export type CatalogDetail = CatalogCard & {
  description: string;
  images: { url: string; alt: string }[];
  videoUrl: string | null;
  demoUrl: string | null;
  plans: Plan[];
  modules: string[];
  technologies: string[];
  requirements: string[];
  licensing: string | null;
  installation: string | null;
  support: string | null;
  faqs: Faq[];
  curriculum: CurriculumModule[];
  outcomes: string[];
  prerequisites: string[];
  updatedAt: string;
};

export type CategoryInfo = { slug: string; name: string };

export const sortOptions = ["newest", "popular", "price-asc", "price-desc"] as const;
export type SortOption = (typeof sortOptions)[number];

export type ListQuery = {
  kind: CatalogKind;
  q?: string;
  category?: string;
  sort?: SortOption;
  available?: boolean;
  courseType?: CourseType;
  /** Major units (rupees). */
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  pageSize?: number;
};

export type ListResult = { items: CatalogCard[]; total: number; page: number; pages: number };

/**
 * Catalogue view types. These mirror the future CatalogItem Mongoose model
 * (see docs/ARCHITECTURE.md §5). UI components depend on these types only,
 * so swapping the data source (fixtures -> MongoDB) changes no component.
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
  // kind-specific
  agentMode?: AgentMode;
  courseType?: CourseType;
  instructor?: string;
  duration?: string;
  level?: string;
};

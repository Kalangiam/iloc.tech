import mongoose, { Schema, type InferSchemaType } from "mongoose";

const intMinor = { type: Number, min: 0, validate: { validator: Number.isInteger, message: "must be integer minor units" } };

const priceSchema = new Schema(
  {
    currency: { type: String, enum: ["INR", "USD"], required: true },
    amountMinor: { ...intMinor, required: true },
    discountedMinor: intMinor,
    interval: { type: String, enum: ["month", "year"] },
  },
  { _id: false },
);

const planSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 300 },
    prices: { type: [priceSchema], default: [] },
    features: { type: [String], default: [] },
  },
  { _id: false },
);

const catalogItemSchema = new Schema(
  {
    kind: { type: String, enum: ["product", "agent", "course"], required: true },
    slug: { type: String, required: true, lowercase: true, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/, maxlength: 100 },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    summary: { type: String, required: true, trim: true, maxlength: 300 },
    description: { type: String, trim: true, maxlength: 10000, default: "" },
    category: { type: String, required: true, lowercase: true, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
    images: { type: [new Schema({ url: { type: String, required: true }, alt: { type: String, default: "" } }, { _id: false })], default: [] },
    videoUrl: { type: String, trim: true },
    demoUrl: { type: String, trim: true },
    features: { type: [String], default: [] },
    status: { type: String, enum: ["available", "beta", "coming_soon", "in_development"], default: "coming_soon" },
    purchaseModel: { type: String, enum: ["one_time", "subscription", "license", "quotation", "contact"], default: "contact" },
    plans: { type: [planSchema], default: [] },
    /** Derived from plans (INR) on validate; used for filtering and sorting. */
    startingPriceMinor: { type: Number, min: 0 },
    featured: { type: Boolean, default: false },
    popularity: { type: Number, default: 0 },
    publishStatus: { type: String, enum: ["draft", "published", "archived"], default: "draft" },
    /** Layout/sample content. Rendered with a visible "Sample" badge; never seeded in production. */
    sample: { type: Boolean, default: false },
    // kind-specific
    agentMode: { type: String, enum: ["demo", "external_link", "api_connected", "hosted"] },
    courseType: { type: String, enum: ["recorded", "live", "masterclass", "workshop", "cohort"] },
    instructor: { type: String, trim: true, maxlength: 120 },
    duration: { type: String, trim: true, maxlength: 60 },
    level: { type: String, trim: true, maxlength: 60 },
    /** Extra detail sections: modules, technologies, requirements, licensing, installation, support, faqs, curriculum, outcomes, prerequisites. */
    details: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

catalogItemSchema.index({ kind: 1, slug: 1 }, { unique: true });
catalogItemSchema.index({ publishStatus: 1, kind: 1, featured: -1, createdAt: -1 });
catalogItemSchema.index({ publishStatus: 1, kind: 1, category: 1 });

catalogItemSchema.pre("validate", function () {
  const inr = this.plans.flatMap((p) => p.prices).filter((p) => p.currency === "INR");
  this.startingPriceMinor = inr.length ? Math.min(...inr.map((p) => p.discountedMinor ?? p.amountMinor)) : undefined;
});

export type CatalogItemDoc = InferSchemaType<typeof catalogItemSchema>;
export const CatalogItem =
  (mongoose.models.CatalogItem as mongoose.Model<CatalogItemDoc>) ??
  mongoose.model<CatalogItemDoc>("CatalogItem", catalogItemSchema);

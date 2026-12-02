import mongoose, { Schema, type InferSchemaType } from "mongoose";

const founderSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    role: { type: String, trim: true, maxlength: 120, default: "Founder" },
    bio: { type: String, trim: true, maxlength: 1200 },
    photoUrl: { type: String, trim: true, maxlength: 300 },
  },
  { _id: false },
);

/** One document (key "main"). Every field is optional: empty means "use the default / show nothing". */
const siteSettingsSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "main" },
    contact: {
      phone: { type: String, trim: true, maxlength: 30 },
      email: { type: String, trim: true, maxlength: 200 },
      address: { type: String, trim: true, maxlength: 400 },
    },
    social: {
      linkedin: { type: String, trim: true, maxlength: 300 },
      instagram: { type: String, trim: true, maxlength: 300 },
      youtube: { type: String, trim: true, maxlength: 300 },
      x: { type: String, trim: true, maxlength: 300 },
      github: { type: String, trim: true, maxlength: 300 },
    },
    founders: { type: [founderSchema], default: undefined },
    homepage: {
      heroHeadline: { type: String, trim: true, maxlength: 120 },
      heroText: { type: String, trim: true, maxlength: 400 },
      ctaHeadline: { type: String, trim: true, maxlength: 120 },
    },
  },
  { timestamps: true },
);

const reviewSchema = new Schema(
  {
    /** Optional link to a catalogue item; empty = a general company testimonial. */
    itemKind: { type: String, enum: ["product", "agent", "course"] },
    itemSlug: { type: String, trim: true, maxlength: 100 },
    authorName: { type: String, required: true, trim: true, maxlength: 120 },
    authorRole: { type: String, trim: true, maxlength: 160 },
    rating: { type: Number, min: 1, max: 5 },
    body: { type: String, required: true, trim: true, minlength: 10, maxlength: 1000 },
    status: { type: String, enum: ["approved", "hidden"], default: "approved" },
    showOnHome: { type: Boolean, default: false },
  },
  { timestamps: true },
);
reviewSchema.index({ status: 1, itemKind: 1, itemSlug: 1, createdAt: -1 });
reviewSchema.index({ status: 1, showOnHome: 1, createdAt: -1 });

const money = { type: Number, min: 0, validate: { validator: Number.isInteger, message: "must be integer minor units" } };
const couponSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, match: /^[A-Z0-9_-]{3,32}$/ },
    type: { type: String, enum: ["percent", "fixed"], required: true },
    /** percent: 1-100. fixed: paise. */
    value: { type: Number, required: true, min: 1, validate: { validator: Number.isInteger, message: "must be a whole number" } },
    minOrderMinor: money,
    maxDiscountMinor: money,
    startsAt: { type: Date },
    expiresAt: { type: Date },
    usageLimit: { type: Number, min: 1, validate: { validator: Number.isInteger, message: "must be a whole number" } },
    usedCount: { type: Number, default: 0, min: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type SiteSettingsDoc = InferSchemaType<typeof siteSettingsSchema>;
export type ReviewDoc = InferSchemaType<typeof reviewSchema>;
export type CouponDoc = InferSchemaType<typeof couponSchema>;

export const SiteSettings = (mongoose.models.SiteSettings as mongoose.Model<SiteSettingsDoc>) ?? mongoose.model<SiteSettingsDoc>("SiteSettings", siteSettingsSchema);
export const Review = (mongoose.models.Review as mongoose.Model<ReviewDoc>) ?? mongoose.model<ReviewDoc>("Review", reviewSchema);
export const Coupon = (mongoose.models.Coupon as mongoose.Model<CouponDoc>) ?? mongoose.model<CouponDoc>("Coupon", couponSchema);

import mongoose, { Schema, type InferSchemaType } from "mongoose";

const minor = { type: Number, min: 0, validate: { validator: Number.isInteger, message: "must be integer minor units" } };

/** One cart per user. Only references: prices are always re-read from the catalogue on the server. */
const cartSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, required: true, unique: true },
    items: { type: [new Schema({ itemId: { type: Schema.Types.ObjectId, required: true }, planName: { type: String, required: true } }, { _id: false })], default: [] },
    couponCode: { type: String, uppercase: true, trim: true },
  },
  { timestamps: true },
);

/** Line items are snapshots: later catalogue edits never change what a customer bought. */
const orderLineSchema = new Schema(
  {
    itemId: { type: Schema.Types.ObjectId, required: true },
    kind: { type: String, enum: ["product", "agent", "course"], required: true },
    slug: { type: String, required: true },
    title: { type: String, required: true },
    planName: { type: String, required: true },
    unitMinor: { ...minor, required: true },
  },
  { _id: false },
);

const orderSchema = new Schema(
  {
    number: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, required: true, index: true },
    lines: { type: [orderLineSchema], required: true },
    currency: { type: String, enum: ["INR"], default: "INR" },
    subtotalMinor: { ...minor, required: true },
    discountMinor: { ...minor, default: 0 },
    totalMinor: { ...minor, required: true },
    couponCode: { type: String },
    /** Prices include any applicable tax. A separate GST breakdown is added once tax details are configured. */
    status: { type: String, enum: ["pending", "paid", "failed", "cancelled"], default: "pending" },
    provider: { type: String, enum: ["stripe", "razorpay"], required: true },
    /** Stripe checkout session id / Razorpay order id. */
    providerRef: { type: String, required: true },
    providerPaymentId: { type: String },
    paidAt: { type: Date },
  },
  { timestamps: true },
);
orderSchema.index({ provider: 1, providerRef: 1 }, { unique: true });
orderSchema.index({ createdAt: -1 });

/** Access rights. Created ONLY by verified payment fulfilment (or an admin grant in future). */
const entitlementSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, required: true },
    itemId: { type: Schema.Types.ObjectId, required: true },
    kind: { type: String, enum: ["product", "agent", "course"], required: true },
    slug: { type: String, required: true },
    title: { type: String, required: true },
    orderId: { type: Schema.Types.ObjectId, required: true },
    status: { type: String, enum: ["active", "revoked"], default: "active" },
  },
  { timestamps: true },
);
entitlementSchema.index({ userId: 1, itemId: 1 }, { unique: true });

/** Webhook idempotency: an event id is processed at most once. */
const webhookEventSchema = new Schema(
  {
    provider: { type: String, required: true },
    eventId: { type: String, required: true },
    type: { type: String },
    createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 90 },
  },
  { versionKey: false },
);
webhookEventSchema.index({ provider: 1, eventId: 1 }, { unique: true });

export type CartDoc = InferSchemaType<typeof cartSchema>;
export type OrderDoc = InferSchemaType<typeof orderSchema>;
export type EntitlementDoc = InferSchemaType<typeof entitlementSchema>;

export const Cart = (mongoose.models.Cart as mongoose.Model<CartDoc>) ?? mongoose.model<CartDoc>("Cart", cartSchema);
export const Order = (mongoose.models.Order as mongoose.Model<OrderDoc>) ?? mongoose.model<OrderDoc>("Order", orderSchema);
export const Entitlement = (mongoose.models.Entitlement as mongoose.Model<EntitlementDoc>) ?? mongoose.model<EntitlementDoc>("Entitlement", entitlementSchema);
export const WebhookEvent = (mongoose.models.WebhookEvent as mongoose.Model<{ provider: string; eventId: string; type?: string | null }>) ?? mongoose.model("WebhookEvent", webhookEventSchema);

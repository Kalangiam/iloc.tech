import mongoose, { Schema, type InferSchemaType } from "mongoose";

const enquirySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 200 },
    phone: { type: String, trim: true, maxlength: 30 },
    organization: { type: String, trim: true, maxlength: 160 },
    service: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, required: true, trim: true, maxlength: 4000 },
    budget: { type: String, trim: true, maxlength: 60 },
    /** Product/course the visitor came from, if any (slug). */
    ref: { type: String, trim: true, maxlength: 100 },
    status: { type: String, enum: ["new", "in_progress", "closed"], default: "new" },
    /** Salted hash, only used for rate limiting. Raw IPs are never stored. */
    ipHash: { type: String, required: true },
  },
  { timestamps: true },
);
enquirySchema.index({ ipHash: 1, createdAt: -1 });
enquirySchema.index({ status: 1, createdAt: -1 });

export type EnquiryDoc = InferSchemaType<typeof enquirySchema>;
export const Enquiry =
  (mongoose.models.Enquiry as mongoose.Model<EnquiryDoc>) ?? mongoose.model<EnquiryDoc>("Enquiry", enquirySchema);

import mongoose, { Schema, type InferSchemaType } from "mongoose";

const categorySchema = new Schema(
  {
    kind: { type: String, enum: ["product", "agent", "course"], required: true },
    slug: { type: String, required: true, lowercase: true, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
categorySchema.index({ kind: 1, slug: 1 }, { unique: true });

export type CategoryDoc = InferSchemaType<typeof categorySchema>;
export const Category =
  (mongoose.models.Category as mongoose.Model<CategoryDoc>) ?? mongoose.model<CategoryDoc>("Category", categorySchema);

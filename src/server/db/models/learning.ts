import mongoose, { Schema, type InferSchemaType } from "mongoose";

/** Course lessons. Delivered only to users holding an active entitlement (see server/learning/access.ts). */
const lessonSchema = new Schema(
  {
    itemId: { type: Schema.Types.ObjectId, required: true },
    module: { type: String, required: true, trim: true, maxlength: 120 },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    videoUrl: { type: String, trim: true, maxlength: 500 },
    minutes: { type: Number, min: 1, max: 1000 },
    order: { type: Number, required: true },
  },
  { timestamps: true },
);
lessonSchema.index({ itemId: 1, order: 1 });

const liveSessionSchema = new Schema(
  {
    itemId: { type: Schema.Types.ObjectId, required: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    startsAt: { type: Date, required: true },
    minutes: { type: Number, min: 1, max: 1000 },
    joinUrl: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true },
);
liveSessionSchema.index({ itemId: 1, startsAt: 1 });

const progressSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, required: true },
    itemId: { type: Schema.Types.ObjectId, required: true },
    lessonId: { type: Schema.Types.ObjectId, required: true },
    completedAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
);
progressSchema.index({ userId: 1, lessonId: 1 }, { unique: true });
progressSchema.index({ userId: 1, itemId: 1 });

/** What a buyer receives for products and agents: a launch link and/or instructions. Shown only to entitled users. */
const itemAccessSchema = new Schema(
  {
    itemId: { type: Schema.Types.ObjectId, required: true, unique: true },
    launchUrl: { type: String, trim: true, maxlength: 500 },
    instructions: { type: String, trim: true, maxlength: 4000 },
  },
  { timestamps: true },
);

export type LessonDoc = InferSchemaType<typeof lessonSchema>;
export const Lesson = (mongoose.models.Lesson as mongoose.Model<LessonDoc>) ?? mongoose.model<LessonDoc>("Lesson", lessonSchema);
export const LiveSession = (mongoose.models.LiveSession as mongoose.Model<InferSchemaType<typeof liveSessionSchema>>) ?? mongoose.model("LiveSession", liveSessionSchema);
export const Progress = (mongoose.models.Progress as mongoose.Model<InferSchemaType<typeof progressSchema>>) ?? mongoose.model("Progress", progressSchema);
export const ItemAccess = (mongoose.models.ItemAccess as mongoose.Model<InferSchemaType<typeof itemAccessSchema>>) ?? mongoose.model("ItemAccess", itemAccessSchema);

import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { roles } from "@/lib/roles";

const userSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 200 },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    /** scrypt hash; excluded from queries unless explicitly selected. */
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: roles, default: "customer" },
    status: { type: String, enum: ["active", "disabled"], default: "active" },
    emailVerifiedAt: { type: Date },
    lastLoginAt: { type: Date },
  },
  { timestamps: true },
);

const sessionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    /** sha256 of the cookie value; the raw token exists only in the browser. */
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    userAgent: { type: String, maxlength: 200 },
  },
  { timestamps: true },
);
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const authTokenSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["verify_email", "reset_password"], required: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date },
  },
  { timestamps: true },
);
authTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const rateLimitSchema = new Schema({
  key: { type: String, required: true, unique: true },
  count: { type: Number, required: true },
  resetAt: { type: Date, required: true },
});
rateLimitSchema.index({ resetAt: 1 }, { expireAfterSeconds: 0 });

const auditLogSchema = new Schema(
  {
    actorId: { type: Schema.Types.ObjectId, ref: "User" },
    action: { type: String, required: true, maxlength: 80 },
    targetType: { type: String, maxlength: 40 },
    targetId: { type: String, maxlength: 80 },
    meta: { type: Schema.Types.Mixed },
    ipHash: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ actorId: 1, createdAt: -1 });

export type UserDoc = InferSchemaType<typeof userSchema>;
export type SessionDoc = InferSchemaType<typeof sessionSchema>;
export type AuthTokenDoc = InferSchemaType<typeof authTokenSchema>;
export type RateLimitDoc = InferSchemaType<typeof rateLimitSchema>;
export type AuditLogDoc = InferSchemaType<typeof auditLogSchema>;

export const User = (mongoose.models.User as mongoose.Model<UserDoc>) ?? mongoose.model<UserDoc>("User", userSchema);
export const Session = (mongoose.models.Session as mongoose.Model<SessionDoc>) ?? mongoose.model<SessionDoc>("Session", sessionSchema);
export const AuthToken = (mongoose.models.AuthToken as mongoose.Model<AuthTokenDoc>) ?? mongoose.model<AuthTokenDoc>("AuthToken", authTokenSchema);
export const RateLimit = (mongoose.models.RateLimit as mongoose.Model<RateLimitDoc>) ?? mongoose.model<RateLimitDoc>("RateLimit", rateLimitSchema);
export const AuditLog = (mongoose.models.AuditLog as mongoose.Model<AuditLogDoc>) ?? mongoose.model<AuditLogDoc>("AuditLog", auditLogSchema);

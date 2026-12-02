/**
 * Creates (or promotes) the first owner account. Run: npm run create-admin
 * Reads ADMIN_EMAIL, ADMIN_NAME and ADMIN_PASSWORD from the environment (.env.local) so no
 * credentials ever appear in code, shell history or git. Local database only unless --force.
 */
import mongoose from "mongoose";
import { User } from "@/server/db/models/auth";
import { hashPassword } from "@/server/auth/password";
import { passwordSchema } from "@/lib/validation/auth";

const uri = process.env.MONGODB_URI;
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
if (!uri || !email || !password) throw new Error("Set MONGODB_URI, ADMIN_EMAIL and ADMIN_PASSWORD in .env.local");
if (!/127\.0\.0\.1|localhost/.test(uri) && !process.argv.includes("--force")) throw new Error("Refusing to touch a non-local database without --force");
passwordSchema.parse(password);

async function main() {
  await mongoose.connect(uri!);
  await User.syncIndexes();
  const passwordHash = await hashPassword(password!);
  const existing = await User.findOne({ email });
  if (existing) {
    await User.updateOne({ _id: existing._id }, { role: "owner", status: "active", emailVerifiedAt: existing.emailVerifiedAt ?? new Date(), passwordHash });
    console.log(`Updated ${email} -> owner (password reset).`);
  } else {
    await User.create({ email, name: process.env.ADMIN_NAME?.trim() || "Owner", passwordHash, role: "owner", emailVerifiedAt: new Date() });
    console.log(`Created owner ${email}.`);
  }
  await mongoose.disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });

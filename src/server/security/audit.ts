import "server-only";
import { connectDb } from "@/server/db/connect";
import { AuditLog } from "@/server/db/models/auth";

/** Append-only security/admin audit trail. Never include secrets or tokens in `meta`. */
export async function audit(entry: {
  action: string;
  actorId?: string;
  targetType?: string;
  targetId?: string;
  ipHash?: string;
  meta?: Record<string, unknown>;
}): Promise<void> {
  try {
    await connectDb();
    await AuditLog.create(entry);
  } catch (err) {
    // Auditing must not break the user's request, but a failure must be visible in logs.
    console.error("audit write failed", entry.action, err);
  }
}

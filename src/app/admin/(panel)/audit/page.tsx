import type { Metadata } from "next";
import { adminAudit } from "@/server/admin/queries";
import { requirePermission } from "@/server/auth/guards";

export const metadata: Metadata = { title: "Audit log" };

export default async function AuditAdmin() {
  await requirePermission("audit:read");
  const rows = await adminAudit();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Audit log</h1>
      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-border text-xs text-muted-foreground"><tr><th className="p-3 font-medium">When</th><th className="p-3 font-medium">Who</th><th className="p-3 font-medium">Action</th><th className="p-3 font-medium">Target</th></tr></thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r.id}><td className="whitespace-nowrap p-3 text-muted-foreground">{new Date(r.at).toLocaleString("en-IN")}</td><td className="p-3">{r.actor}</td><td className="p-3 font-mono text-xs">{r.action}</td><td className="p-3 text-muted-foreground">{r.target}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

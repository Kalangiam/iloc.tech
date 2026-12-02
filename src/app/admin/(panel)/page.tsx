import Link from "next/link";
import { adminCounts } from "@/server/admin/queries";
import { can } from "@/lib/permissions";
import { requireRole } from "@/server/auth/guards";
import { staffRoles } from "@/lib/roles";

const labels = { product: "Products", agent: "AI Agents", course: "Courses" } as const;

export default async function AdminHome() {
  const user = await requireRole(staffRoles);
  const { items, enquiriesNew, users } = await adminCounts();
  const n = (kind: string, status?: string) => items.filter((i) => i._id.kind === kind && (!status || i._id.publishStatus === status)).reduce((s, i) => s + i.n, 0);
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-semibold">Dashboard</h1>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {can(user.role, "catalog:write") && (Object.keys(labels) as (keyof typeof labels)[]).map((k) => (
          <li key={k}>
            <Link href={`/admin/catalog?kind=${k}`} className="block rounded-2xl border border-border bg-card p-5 shadow-card hover:border-foreground/20">
              <p className="text-sm text-muted-foreground">{labels[k]}</p>
              <p className="mt-1 text-3xl font-semibold">{n(k)}</p>
              <p className="mt-1 text-xs text-muted-foreground">{n(k, "published")} published · {n(k, "draft")} draft</p>
            </Link>
          </li>
        ))}
        <li>
          <Link href="/admin/enquiries" className="block rounded-2xl border border-border bg-card p-5 shadow-card hover:border-foreground/20">
            <p className="text-sm text-muted-foreground">New enquiries</p>
            <p className="mt-1 text-3xl font-semibold">{enquiriesNew}</p>
          </Link>
        </li>
        {can(user.role, "users:read") && (
          <li className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <p className="text-sm text-muted-foreground">Registered users</p>
            <p className="mt-1 text-3xl font-semibold">{users}</p>
          </li>
        )}
      </ul>
      <p className="text-sm text-muted-foreground">Orders, payments and revenue analytics appear here once online checkout is built (Phase 6).</p>
    </div>
  );
}

import type { Metadata } from "next";
import { AdminNav } from "@/components/admin/admin-nav";
import { Container } from "@/components/layout/container";
import { can } from "@/lib/permissions";
import { requireRole } from "@/server/auth/guards";
import { staffRoles } from "@/lib/roles";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Admin" }, robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole(staffRoles);
  const allowed = (["catalog:write", "users:read", "audit:read", "settings:write", "reviews:manage", "coupons:manage", "orders:read"] as const)
    .filter((p) => can(user.role, p))
    .map((p) => ({ "catalog:write": "catalog", "users:read": "users", "audit:read": "audit", "settings:write": "settings", "reviews:manage": "reviews", "coupons:manage": "coupons", "orders:read": "orders" })[p]);
  return (
    <Container className="grid max-w-7xl gap-8 py-10 lg:grid-cols-[220px_1fr]">
      <aside className="space-y-4">
        <div className="px-3">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-brand">Admin</p>
          <p className="mt-1 truncate text-sm text-muted-foreground">{user.email} · {user.role}</p>
        </div>
        <AdminNav allowed={allowed} />
      </aside>
      <div className="min-w-0">{children}</div>
    </Container>
  );
}

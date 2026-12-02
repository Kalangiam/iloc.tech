import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { can } from "@/lib/permissions";
import { roles } from "@/lib/roles";
import { adminUsers } from "@/server/admin/queries";
import { setUserRole, setUserStatus } from "@/server/admin/actions";
import { requirePermission } from "@/server/auth/guards";

export const metadata: Metadata = { title: "Users" };

export default async function UsersAdmin() {
  const me = await requirePermission("users:read");
  const manage = can(me.role, "users:manage");
  const rows = await adminUsers();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Users</h1>
      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-border text-xs text-muted-foreground">
            <tr><th className="p-3 font-medium">User</th><th className="p-3 font-medium">Role</th><th className="p-3 font-medium">Status</th>{manage && <th className="p-3 font-medium">Actions</th>}</tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((u) => (
              <tr key={u.id}>
                <td className="p-3"><p className="font-medium">{u.name}</p><p className="text-xs text-muted-foreground">{u.email}{!u.verified && " · unverified"}</p></td>
                <td className="p-3">
                  {manage && u.id !== me.id ? (
                    <div className="flex flex-wrap gap-1">
                      {roles.map((r) => (
                        <form key={r} action={setUserRole.bind(null, u.id, r)}>
                          <Button type="submit" size="xs" variant={u.role === r ? "default" : "outline"} disabled={u.role === r}>{r}</Button>
                        </form>
                      ))}
                    </div>
                  ) : <span className="capitalize">{u.role}{u.id === me.id && " (you)"}</span>}
                </td>
                <td className="p-3 capitalize">{u.status}</td>
                {manage && (
                  <td className="p-3">
                    {u.id !== me.id && (
                      <form action={setUserStatus.bind(null, u.id, u.status === "active" ? "disabled" : "active")}>
                        <Button type="submit" size="sm" variant="outline">{u.status === "active" ? "Disable" : "Enable"}</Button>
                      </form>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!manage && <p className="text-sm text-muted-foreground">Only owners can change roles or disable accounts.</p>}
    </div>
  );
}

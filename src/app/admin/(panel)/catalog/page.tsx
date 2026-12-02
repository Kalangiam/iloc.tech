import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import { adminListItems } from "@/server/admin/queries";
import { setPublishStatus } from "@/server/admin/actions";
import { requirePermission } from "@/server/auth/guards";

export const metadata: Metadata = { title: "Catalogue" };
const titles = { product: "Products", agent: "AI Agents", course: "Courses" } as const;
const view = { product: "/products", agent: "/agentbook", course: "/academy" } as const;

export default async function CatalogAdmin({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  await requirePermission("catalog:write");
  const { kind } = await searchParams;
  if (kind !== "product" && kind !== "agent" && kind !== "course") notFound();
  const rows = await adminListItems(kind);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{titles[kind]}</h1>
        <LinkButton href={`/admin/catalog/new?kind=${kind}`} size="sm" className="h-9 px-4">Add new</LinkButton>
      </div>
      {rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">Nothing here yet. Add the first one.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-border text-xs text-muted-foreground">
              <tr><th className="p-3 font-medium">Title</th><th className="p-3 font-medium">Category</th><th className="p-3 font-medium">Visibility</th><th className="p-3 font-medium">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="p-3">
                    <Link href={`/admin/catalog/${r.id}`} className="font-medium hover:underline">{r.title}</Link>
                    <div className="mt-0.5 flex gap-1.5">{r.featured && <Badge variant="secondary">Featured</Badge>}{r.sample && <Badge variant="outline">Sample</Badge>}</div>
                  </td>
                  <td className="p-3 text-muted-foreground">{r.category}</td>
                  <td className="p-3 capitalize">{r.publishStatus}</td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1.5">
                      {r.publishStatus === "published" ? (
                        <>
                          <Link href={`${view[kind]}/${r.slug}`} className="inline-flex h-7 items-center rounded-lg px-2.5 text-[0.8rem] hover:bg-secondary">View</Link>
                          <form action={setPublishStatus.bind(null, r.id, "draft")}><Button type="submit" size="sm" variant="outline">Unpublish</Button></form>
                        </>
                      ) : (
                        <form action={setPublishStatus.bind(null, r.id, "published")}><Button type="submit" size="sm" variant="outline">Publish</Button></form>
                      )}
                      {r.publishStatus !== "archived" && <form action={setPublishStatus.bind(null, r.id, "archived")}><Button type="submit" size="sm" variant="ghost">Archive</Button></form>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

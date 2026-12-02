import type { Metadata } from "next";
import { CategoryForm } from "@/components/admin/category-form";
import { Button } from "@/components/ui/button";
import { adminCategories } from "@/server/admin/queries";
import { deleteCategory } from "@/server/admin/actions";
import { requirePermission } from "@/server/auth/guards";

export const metadata: Metadata = { title: "Categories" };
const kinds = [["product", "Products"], ["agent", "AI agents"], ["course", "Courses"]] as const;

export default async function CategoriesAdmin() {
  await requirePermission("catalog:write");
  const cats = await adminCategories();
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Categories</h1>
      <CategoryForm />
      {kinds.map(([kind, label]) => (
        <section key={kind} className="space-y-3">
          <h2 className="font-semibold">{label}</h2>
          <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
            {cats.filter((c) => c.kind === kind).map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 p-3 text-sm">
                <span>{c.name} <span className="text-xs text-muted-foreground">/{c.slug} · {c.items} item{c.items === 1 ? "" : "s"}</span></span>
                {c.items === 0 ? <form action={deleteCategory.bind(null, c.id)}><Button type="submit" variant="ghost" size="sm">Delete</Button></form> : <span className="text-xs text-muted-foreground">In use</span>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

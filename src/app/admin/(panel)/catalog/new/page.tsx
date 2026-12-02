import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ItemForm } from "@/components/admin/item-form";
import { adminCategories } from "@/server/admin/queries";
import { requirePermission } from "@/server/auth/guards";

export const metadata: Metadata = { title: "Add item" };
const names = { product: "product", agent: "AI agent", course: "course" } as const;

export default async function NewItem({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  await requirePermission("catalog:write");
  const { kind } = await searchParams;
  if (kind !== "product" && kind !== "agent" && kind !== "course") notFound();
  const categories = await adminCategories(kind);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Add {names[kind]}</h1>
      {categories.length === 0 && <p className="rounded-lg bg-warning/10 px-3 py-2 text-sm">Create a category for this type first (Categories page).</p>}
      <ItemForm kind={kind} categories={categories} />
    </div>
  );
}

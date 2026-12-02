import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ItemForm, type ItemDefaults } from "@/components/admin/item-form";
import { adminCategories, adminGetItem } from "@/server/admin/queries";
import { requirePermission } from "@/server/auth/guards";

export const metadata: Metadata = { title: "Edit item" };

export default async function EditItem({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  await requirePermission("catalog:write");
  const { id } = await params;
  const { created } = await searchParams;
  const item = await adminGetItem(id);
  if (!item) notFound();
  const categories = await adminCategories(item.kind);
  const defaults: ItemDefaults = { ...(item as unknown as ItemDefaults), id: item._id, details: (item.details ?? {}) as ItemDefaults["details"] };
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Edit: {item.title}</h1>
        <Link href={`/admin/catalog/${id}/content`} className="text-sm font-medium text-brand hover:underline">Delivery content (lessons, access) →</Link>
      </div>
      {created && (
        <p role="status" className="rounded-lg bg-success/10 px-3 py-2 text-sm text-success">
          Created.{item.publishStatus === "published" ? " It is live on the site." : " It is hidden until you set Visibility to Published."}
        </p>
      )}
      <ItemForm kind={item.kind} categories={categories} defaults={defaults} />
    </div>
  );
}

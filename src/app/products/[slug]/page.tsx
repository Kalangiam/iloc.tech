import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ItemDetail } from "@/components/catalog/item-detail";
import { getItem } from "@/server/catalog/service";
import { listItemReviews } from "@/server/site/settings";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await getItem("product", slug);
  if (!item) return { title: "Not found", robots: { index: false } };
  return {
    title: item.title,
    description: item.summary,
    alternates: { canonical: `/products/${item.slug}` },
    openGraph: { title: item.title, description: item.summary, type: "website", images: item.imageUrl ? [item.imageUrl] : undefined },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const item = await getItem("product", slug);
  if (!item) notFound();
  const reviews = await listItemReviews("product", slug);
  return <ItemDetail item={item} reviews={reviews} />;
}

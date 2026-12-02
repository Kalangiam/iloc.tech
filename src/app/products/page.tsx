import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogListing } from "@/components/catalog/listing";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import type { RawParams } from "@/lib/listing-params";

export const metadata: Metadata = {
  title: "Products",
  description: "Software we build and sell: ERP systems, education management, e-commerce and business applications.",
  alternates: { canonical: "/products" },
};

export default async function Page({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  return (
    <>
      <PageHeader eyebrow="Software marketplace" title="Products" description="Software we build and sell: ERP systems, education management, e-commerce and business applications." crumbs={[{ label: "Home", href: "/" }, { label: "Products" }]} />
      <Container className="py-12">
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
          <CatalogListing kind="product" basePath="/products" params={params} />
        </Suspense>
      </Container>
    </>
  );
}

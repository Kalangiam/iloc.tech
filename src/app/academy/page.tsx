import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogListing } from "@/components/catalog/listing";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import type { RawParams } from "@/lib/listing-params";

export const metadata: Metadata = {
  title: "Academy",
  description: "Recorded courses, live classes, masterclasses and workshops for developers building real applications.",
  alternates: { canonical: "/academy" },
};

export default async function Page({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  return (
    <>
      <PageHeader eyebrow="iloc Academy" title="Academy" description="Recorded courses, live classes, masterclasses and workshops for developers building real applications." crumbs={[{ label: "Home", href: "/" }, { label: "Academy" }]} />
      <Container className="py-12">
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
          <CatalogListing kind="course" basePath="/academy" params={params} />
        </Suspense>
      </Container>
    </>
  );
}

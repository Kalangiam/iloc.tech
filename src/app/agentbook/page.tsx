import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogListing } from "@/components/catalog/listing";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import type { RawParams } from "@/lib/listing-params";

export const metadata: Metadata = {
  title: "AgentBook",
  description: "Our marketplace for AI agents and agentic applications. Each listing states whether it is a demo or a production agent.",
  alternates: { canonical: "/agentbook" },
};

export default async function Page({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  return (
    <>
      <PageHeader eyebrow="AI agents" title="AgentBook" description="Our marketplace for AI agents and agentic applications. Each listing states whether it is a demo or a production agent." crumbs={[{ label: "Home", href: "/" }, { label: "AgentBook" }]} />
      <Container className="py-12">
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
          <CatalogListing kind="agent" basePath="/agentbook" params={params} />
        </Suspense>
      </Container>
    </>
  );
}

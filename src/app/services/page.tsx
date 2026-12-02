import type { Metadata } from "next";
import { Container, Section, SectionHeading } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { services } from "@/config/services";

export const metadata: Metadata = {
  title: "Custom Development Services",
  description: "Custom ERP, school and college systems, e-commerce, web, AI and agentic AI applications built for your organisation.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Services"
        title="Software built around your organisation"
        description="Need something tailored? Tell us what you are building and we will respond with a plan."
        crumbs={[{ label: "Home", href: "/" }, { label: "Services" }]}
      />
      <Section>
        <Container>
          <ul className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <li key={s.title} className="bg-card p-7">
                <h2 className="text-lg font-semibold">{s.title}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
      <Section tone="muted" id="enquire">
        <Container className="max-w-3xl">
          <SectionHeading title="Start a project" description="Share a few details and we will get back to you." />
          <EnquiryForm />
        </Container>
      </Section>
    </>
  );
}

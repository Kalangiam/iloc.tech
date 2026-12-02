import type { Metadata } from "next";
import { Boxes, Bot, GraduationCap, Wrench } from "lucide-react";
import { Container, Section, SectionHeading } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About Us",
  description: "iloc.tech is a technology team building software products, AI agents and developer education.",
  alternates: { canonical: "/about" },
};

const pillars = [
  { icon: Boxes, title: "Software marketplace", text: "ERP systems, school and college management, e-commerce and business applications." },
  { icon: Bot, title: "AgentBook", text: "A marketplace for AI agents and agentic applications." },
  { icon: GraduationCap, title: "iloc Academy", text: "Recorded courses, live masterclasses and workshops for developers." },
  { icon: Wrench, title: "Custom development", text: "Tailored software for organisations with specific needs." },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About us"
        title="A technology team building practical software"
        description="iloc.tech develops and sells software products and AI applications, and teaches the skills behind them."
        crumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]}
      />
      <Section>
        <Container>
          <SectionHeading eyebrow="What we do" title="Four pillars, one platform" />
          <ul className="grid gap-6 sm:grid-cols-2">
            {pillars.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-2xl border border-border bg-card p-6">
                <Icon className="size-6 text-brand" strokeWidth={1.5} aria-hidden />
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
      <Section tone="muted">
        <Container>
          <SectionHeading eyebrow="Founders" title="The people behind iloc.tech" />
          <ul className="grid gap-6 sm:grid-cols-2">
            {siteConfig.founders.map((f) => (
              <li key={f.name} className="flex items-center gap-5 rounded-2xl border border-border bg-card p-6">
                <span aria-hidden className="flex size-20 shrink-0 items-center justify-center rounded-full bg-secondary text-2xl font-semibold text-muted-foreground">{f.name[0]}</span>
                <div>
                  <h3 className="text-lg font-semibold">{f.name}</h3>
                  <p className="text-sm text-muted-foreground">{f.role}</p>
                  {f.bio && <p className="mt-2 text-sm">{f.bio}</p>}
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
    </>
  );
}

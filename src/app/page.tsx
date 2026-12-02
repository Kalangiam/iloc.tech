import Link from "next/link";
import { ArrowRight, Boxes, Cpu, GraduationCap, Layers, LineChart, ShieldCheck, Sparkles, Users, Briefcase, Bot, ShoppingCart, School } from "lucide-react";
import { Container, Section, SectionHeading } from "@/components/layout/container";
import { CatalogCardView, EmptyState } from "@/components/catalog/catalog-card";
import { EcosystemVisual } from "@/components/home/ecosystem-visual";
import { LinkButton } from "@/components/ui/link-button";
import { JsonLd } from "@/components/seo/json-ld";
import { siteConfig } from "@/config/site";
import { listFeatured } from "@/server/catalog/service";


const ecosystem = [
  { icon: Briefcase, title: "Business Software", text: "ERP and management systems for growing organisations.", href: "/products?category=business" },
  { icon: School, title: "Education Management", text: "School and college platforms for administrators, teachers and families.", href: "/products?category=education" },
  { icon: ShoppingCart, title: "E-commerce Solutions", text: "Storefronts and commerce platforms built to scale.", href: "/products?category=ecommerce" },
  { icon: Bot, title: "AI Applications", text: "Intelligent agents and AI-powered tools in AgentBook.", href: "/agentbook" },
  { icon: GraduationCap, title: "Developer Education", text: "Courses, live masterclasses and workshops.", href: "/academy" },
];

const reasons = [
  { icon: Boxes, title: "Practical software", text: "Products designed around real operational problems." },
  { icon: Cpu, title: "Modern technology", text: "Built on current, well-supported tooling." },
  { icon: Layers, title: "Scalable architecture", text: "Foundations that grow from one user to many." },
  { icon: Sparkles, title: "Continuous innovation", text: "New products, agents and courses ship regularly." },
  { icon: LineChart, title: "Practical learning", text: "Education focused on building, not theory alone." },
  { icon: Users, title: "Customer-focused", text: "We build with the people who use the software." },
];

export const revalidate = 60;

export default async function HomePage() {
  const [products, agents, courses] = await Promise.all([
    listFeatured("product", 3),
    listFeatured("agent", 3),
    listFeatured("course", 3),
  ]);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: siteConfig.name,
          url: siteConfig.url,
          description: siteConfig.description,
          founder: siteConfig.founders.map((f) => ({ "@type": "Person", name: f.name })),
          sameAs: Object.values(siteConfig.social).filter(Boolean),
        }}
      />
      {/* Hero */}
      <section className="overflow-hidden pb-16 pt-14 sm:pb-24 sm:pt-20">
        <Container className="grid items-center gap-14 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              <span className="size-1.5 rounded-full bg-brand" aria-hidden /> Software · AI · Learning
            </p>
            <h1 className="text-5xl font-semibold leading-[1.05] sm:text-6xl lg:text-7xl">{siteConfig.tagline}</h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground">
              Discover powerful software products, intelligent AI applications, and practical learning
              experiences built for the next generation of businesses and developers.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <LinkButton href="/products">Explore Products</LinkButton>
              <LinkButton href="/agentbook" variant="outline">Discover AgentBook</LinkButton>
            </div>
          </div>
          <EcosystemVisual />
        </Container>
      </section>

      {/* Featured products */}
      <Section tone="muted">
        <Container>
          <SectionHeading
            eyebrow="Featured products"
            title="Software built to run your organisation"
            action={<LinkButton href="/products" variant="ghost" className="px-3">All products <ArrowRight className="size-4" /></LinkButton>}
          />
          {products.length ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => <CatalogCardView key={p.id} item={p} />)}
            </div>
          ) : (
            <EmptyState title="Products are on the way" description="Our first software products will be listed here once published." />
          )}
        </Container>
      </Section>

      {/* Ecosystem */}
      <Section>
        <Container>
          <SectionHeading eyebrow="Ecosystem" title="Explore what we build" description="Four pillars, one platform: software, AI agents, education and custom development." />
          <ul className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {ecosystem.map(({ icon: Icon, title, text, href }) => (
              <li key={title} className="bg-card">
                <Link href={href} className="group flex h-full flex-col p-7 transition-colors hover:bg-secondary/60">
                  <Icon className="size-6 text-brand" strokeWidth={1.5} aria-hidden />
                  <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{text}</p>
                  <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-brand">
                    Explore <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* AgentBook */}
      <Section tone="muted">
        <Container>
          <SectionHeading
            eyebrow="AgentBook"
            title="Meet Your Next Intelligent Assistant."
            description="AgentBook is our marketplace for AI agents and agentic applications. Every listing is clearly labelled as a demo or a production agent."
            action={<LinkButton href="/agentbook">Explore AgentBook</LinkButton>}
          />
          {agents.length ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {agents.map((a) => <CatalogCardView key={a.id} item={a} />)}
            </div>
          ) : (
            <EmptyState title="Agents are coming soon" description="The first AgentBook agents will appear here once published." />
          )}
        </Container>
      </Section>

      {/* Academy */}
      <Section>
        <Container>
          <SectionHeading
            eyebrow="iloc Academy"
            title="Learn With Us"
            description="Recorded courses and instructor-led live classes for developers building real applications."
            action={<LinkButton href="/academy" variant="outline">View all courses</LinkButton>}
          />
          {courses.length ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {courses.map((c) => <CatalogCardView key={c.id} item={c} />)}
            </div>
          ) : (
            <EmptyState title="Courses are on the way" description="Courses and masterclasses will be listed here once published." />
          )}
        </Container>
      </Section>

      {/* Why */}
      <Section tone="muted">
        <Container>
          <SectionHeading eyebrow="Why iloc.tech" title="Built with care, built to last" />
          <ul className="grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {reasons.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <Icon className="size-5 text-brand" strokeWidth={1.75} aria-hidden />
                <h3 className="mt-3 font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* Founders */}
      <Section>
        <Container>
          <SectionHeading eyebrow="Founders" title="The team behind iloc.tech" />
          <ul className="grid gap-6 sm:grid-cols-2">
            {siteConfig.founders.map((f) => (
              <li key={f.name} className="flex items-center gap-5 rounded-2xl border border-border bg-card p-6 shadow-card">
                <span aria-hidden className="flex size-20 shrink-0 items-center justify-center rounded-full bg-secondary text-2xl font-semibold text-muted-foreground">
                  {f.name[0]}
                </span>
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

      {/* Final CTA */}
      <section className="pb-20 sm:pb-28">
        <Container>
          <div className="rounded-3xl bg-primary px-6 py-16 text-center text-primary-foreground sm:px-12 sm:py-20">
            <ShieldCheck className="mx-auto size-7 opacity-70" strokeWidth={1.5} aria-hidden />
            <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-semibold sm:text-5xl">Let&apos;s Build Something Extraordinary.</h2>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <LinkButton href="/products" variant="secondary">Explore Products</LinkButton>
              <LinkButton href="/contact" variant="ghost" className="text-primary-foreground hover:bg-white/10 hover:text-primary-foreground">Contact Us</LinkButton>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

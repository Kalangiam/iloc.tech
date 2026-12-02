import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Container } from "./container";

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted-foreground">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((c, i) => (
          <li key={c.label} className="flex items-center gap-1.5">
            {c.href ? <Link href={c.href} className="hover:text-foreground">{c.label}</Link> : <span aria-current="page" className="text-foreground">{c.label}</span>}
            {i < items.length - 1 && <ChevronRight className="size-3.5" aria-hidden />}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHeader({ eyebrow, title, description, crumbs, children }: { eyebrow?: string; title: string; description?: string; crumbs?: Crumb[]; children?: React.ReactNode }) {
  return (
    <header className="border-b border-border bg-secondary/40 py-14 sm:py-20">
      <Container>
        {crumbs && <Breadcrumbs items={crumbs} />}
        {eyebrow && <p className="mb-3 text-xs font-medium uppercase tracking-[0.14em] text-brand">{eyebrow}</p>}
        <h1 className="max-w-3xl text-4xl font-semibold sm:text-5xl">{title}</h1>
        {description && <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{description}</p>}
        {children}
      </Container>
    </header>
  );
}

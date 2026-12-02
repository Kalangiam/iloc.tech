import { LinkButton } from "@/components/ui/link-button";

export function EmptySection({ title, description, cta }: { title: string; description: string; cta?: { label: string; href: string } }) {
  return (
    <div className="space-y-6">
      {title && <h1 className="text-2xl font-semibold">{title}</h1>}
      <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
        <p className="mx-auto max-w-md text-sm text-muted-foreground">{description}</p>
        {cta && <LinkButton href={cta.href} variant="outline" className="mt-6">{cta.label}</LinkButton>}
      </div>
    </div>
  );
}

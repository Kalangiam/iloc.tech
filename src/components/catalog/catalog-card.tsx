import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Bot, Check, GraduationCap, Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatMinor } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { CatalogCard, ItemStatus, PurchaseModel } from "@/server/catalog/types";

const hrefBase = { product: "/products", agent: "/agentbook", course: "/academy" } as const;
const icon = { product: Package, agent: Bot, course: GraduationCap } as const;

const statusLabel: Record<ItemStatus, string> = {
  available: "Available",
  beta: "Beta",
  coming_soon: "Coming soon",
  in_development: "In development",
};

const priceFallback: Record<PurchaseModel, string> = {
  one_time: "Price on request",
  subscription: "Price on request",
  license: "Licence pricing on request",
  quotation: "Custom quotation",
  contact: "Contact for pricing",
};

function PriceLine({ item }: { item: CatalogCard }) {
  const p = item.price;
  if (!p) return <span className="text-sm text-muted-foreground">{priceFallback[item.purchaseModel]}</span>;
  const per = p.interval ? ` / ${p.interval}` : "";
  return (
    <span className="text-sm">
      {p.discountedMinor != null ? (
        <>
          <span className="font-semibold">{formatMinor(p.discountedMinor, p.currency)}</span>{" "}
          <span className="text-muted-foreground line-through">{formatMinor(p.amountMinor, p.currency)}</span>
        </>
      ) : (
        <span className="font-semibold">
          {formatMinor(p.amountMinor, p.currency)}
          <span className="font-normal text-muted-foreground">{per}</span>
        </span>
      )}
    </span>
  );
}

/** One card frame for products, agents and courses so the marketplace feels like one system. */
export function CatalogCardView({ item, sample = false }: { item: CatalogCard; sample?: boolean }) {
  const Icon = icon[item.kind];
  const href = `${hrefBase[item.kind]}/${item.slug}`;
  const live = item.status === "available";
  const tags: string[] = [];
  if (item.kind === "agent" && item.agentMode === "demo") tags.push("Demo agent");
  if (item.kind === "course" && item.courseType) tags.push(item.courseType.replace("_", " "));
  if (item.hasDemo) tags.push("Live demo");

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/20">
      <div className="relative aspect-[16/10] border-b border-border bg-gradient-to-br from-secondary to-brand-soft">
        {item.imageUrl ? (
          <Image src={item.imageUrl} alt="" fill sizes="(min-width:1024px) 360px, 100vw" className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-foreground/25">
            <Icon className="size-12" strokeWidth={1.25} aria-hidden />
          </div>
        )}
        <Badge variant="secondary" className={cn("absolute left-3 top-3 bg-background/90", live && "text-success")}>
          {statusLabel[item.status]}
        </Badge>
        {sample && (
          <Badge variant="outline" className="absolute right-3 top-3 bg-background/90">Sample</Badge>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium text-muted-foreground">{item.category}</p>
        <h3 className="mt-1.5 text-lg font-semibold leading-snug">
          <Link href={href} className="after:absolute after:inset-0">{item.title}</Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{item.summary}</p>
        {item.features.length > 0 && (
          <ul className="mt-4 space-y-1.5 text-sm">
            {item.features.slice(0, 3).map((f) => (
              <li key={f} className="flex items-center gap-2 text-foreground/80">
                <Check className="size-3.5 shrink-0 text-brand" aria-hidden />
                {f}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <div className="min-w-0">
            <PriceLine item={item} />
            {tags.length > 0 && (
              <p className="mt-0.5 text-xs capitalize text-muted-foreground">{tags.join(" · ")}</p>
            )}
          </div>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-brand">
            View details <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </span>
        </div>
      </div>
    </article>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
      <p className="font-medium">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

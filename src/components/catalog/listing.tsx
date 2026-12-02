import Link from "next/link";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CatalogCardView, EmptyState } from "@/components/catalog/catalog-card";
import { cn } from "@/lib/utils";
import { parseListing, withParams, type RawParams } from "@/lib/listing-params";
import { listCategories, listItems } from "@/server/catalog/service";
import type { CatalogKind } from "@/server/catalog/types";

const noun = { product: "products", agent: "agents", course: "courses" } as const;
const selectClass =
  "h-9 w-full rounded-lg border border-input bg-card px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

/** Shared search / filter / sort / paginate view for Products, AgentBook and Academy. */
export async function CatalogListing({ kind, basePath, params }: { kind: CatalogKind; basePath: string; params: RawParams }) {
  const query = parseListing(params);
  const [result, categories] = await Promise.all([listItems({ kind, ...query }), listCategories(kind)]);
  const filtered = Boolean(query.q || query.category || query.available || query.courseType || query.minPrice != null || query.maxPrice != null);

  return (
    <div className="grid gap-10 lg:grid-cols-[250px_1fr]">
      <aside aria-label="Filters">
        <form method="get" action={basePath} className="space-y-5 lg:sticky lg:top-24">
          <div>
            <label htmlFor="q" className="mb-1.5 block text-sm font-medium">Search</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 size-4 text-muted-foreground" aria-hidden />
              <Input id="q" name="q" defaultValue={query.q} placeholder={`Search ${noun[kind]}`} className="h-9 pl-8" maxLength={80} />
            </div>
          </div>
          <div>
            <label htmlFor="category" className="mb-1.5 block text-sm font-medium">Category</label>
            <select id="category" name="category" defaultValue={query.category ?? ""} className={selectClass}>
              <option value="">All categories</option>
              {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </div>
          {kind === "course" && (
            <div>
              <label htmlFor="type" className="mb-1.5 block text-sm font-medium">Course type</label>
              <select id="type" name="type" defaultValue={query.courseType ?? ""} className={selectClass}>
                <option value="">All types</option>
                {["recorded", "live", "masterclass", "workshop", "cohort"].map((t) => <option key={t} value={t} className="capitalize">{t}</option>)}
              </select>
            </div>
          )}
          <div>
            <label htmlFor="sort" className="mb-1.5 block text-sm font-medium">Sort by</label>
            <select id="sort" name="sort" defaultValue={query.sort} className={selectClass}>
              <option value="newest">Newest</option>
              <option value="popular">Most popular</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </div>
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium">Price (₹)</legend>
            <div className="flex items-center gap-2">
              <Input name="min" type="number" min={0} inputMode="numeric" placeholder="Min" defaultValue={query.minPrice} className="h-9" aria-label="Minimum price" />
              <span aria-hidden className="text-muted-foreground">–</span>
              <Input name="max" type="number" min={0} inputMode="numeric" placeholder="Max" defaultValue={query.maxPrice} className="h-9" aria-label="Maximum price" />
            </div>
          </fieldset>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="available" value="1" defaultChecked={query.available} className="size-4 accent-[var(--brand)]" />
            Available now only
          </label>
          <div className="flex gap-2">
            <Button type="submit" className="h-9 flex-1">Apply</Button>
            {filtered && (
              <Link href={basePath} className="inline-flex h-9 items-center rounded-lg px-3 text-sm text-muted-foreground hover:text-foreground">
                Clear
              </Link>
            )}
          </div>
        </form>
      </aside>

      <div>
        <p className="mb-5 text-sm text-muted-foreground" aria-live="polite">
          {result.total} {result.total === 1 ? noun[kind].slice(0, -1) : noun[kind]}
        </p>
        {result.items.length ? (
          <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {result.items.map((item) => (
              <li key={item.id}><CatalogCardView item={item} /></li>
            ))}
          </ul>
        ) : filtered ? (
          <EmptyState title="No matches" description="Try removing a filter or searching for something else." />
        ) : (
          <EmptyState title={`No ${noun[kind]} published yet`} description="New listings will appear here as soon as they are published." />
        )}

        {result.pages > 1 && (
          <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-2">
            <PageLink disabled={result.page <= 1} href={`${basePath}${withParams(params, { page: String(result.page - 1) })}`} label="Previous page">
              <ChevronLeft className="size-4" />
            </PageLink>
            <span className="px-3 text-sm text-muted-foreground">Page {result.page} of {result.pages}</span>
            <PageLink disabled={result.page >= result.pages} href={`${basePath}${withParams(params, { page: String(result.page + 1) })}`} label="Next page">
              <ChevronRight className="size-4" />
            </PageLink>
          </nav>
        )}
      </div>
    </div>
  );
}

function PageLink({ href, disabled, label, children }: { href: string; disabled: boolean; label: string; children: React.ReactNode }) {
  const cls = "inline-flex size-9 items-center justify-center rounded-lg border border-border bg-card";
  return disabled ? (
    <span aria-hidden className={cn(cls, "opacity-40")}>{children}</span>
  ) : (
    <Link href={href} aria-label={label} className={cn(cls, "hover:bg-secondary")}>{children}</Link>
  );
}

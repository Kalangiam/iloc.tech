import Image from "next/image";
import Link from "next/link";
import { Check, ExternalLink, Info } from "lucide-react";
import { Container } from "@/components/layout/container";
import { JsonLd } from "@/components/seo/json-ld";
import { siteConfig } from "@/config/site";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import { formatMinor } from "@/lib/money";
import { addToCart } from "@/server/commerce/actions";
import type { CatalogDetail, ItemStatus, Price } from "@/server/catalog/types";
import type { PublicReview } from "@/server/site/settings";
import { ReviewCards } from "@/components/home/testimonials";

const base = { product: "/products", agent: "/agentbook", course: "/academy" } as const;
const baseLabel = { product: "Products", agent: "AgentBook", course: "Academy" } as const;
const statusLabel: Record<ItemStatus, string> = { available: "Available", beta: "Beta", coming_soon: "Coming soon", in_development: "In development" };

/** Only allow-listed hosts are embedded; anything else is shown as a plain external link. */
function videoEmbed(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtube.com" && u.searchParams.get("v")) return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(u.searchParams.get("v")!)}`;
    if (host === "youtu.be") return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(u.pathname.slice(1))}`;
    if (host === "vimeo.com" && /^\/\d+$/.test(u.pathname)) return `https://player.vimeo.com/video${u.pathname}`;
  } catch {}
  return null;
}

function priceText(p: Price) {
  const amt = formatMinor(p.discountedMinor ?? p.amountMinor, p.currency);
  return `${amt}${p.interval ? ` / ${p.interval}` : ""}`;
}

function List({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <section>
      <h2 className="text-xl font-semibold">{title}</h2>
      <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {items.map((i) => (
          <li key={i} className="flex items-start gap-2.5 text-sm">
            <Check className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
            {i}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Text({ title, body }: { title: string; body: string | null }) {
  if (!body) return null;
  return (
    <section>
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">{body}</p>
    </section>
  );
}

function PurchasePanel({ item }: { item: CatalogDetail }) {
  const ask = `/contact?item=${item.slug}`;
  const priced = item.price != null;
  const contactOnly = item.purchaseModel === "contact" || item.purchaseModel === "quotation" || !priced;
  const notLive = item.status !== "available" && item.status !== "beta";
  return (
    <aside className="h-fit rounded-2xl border border-border bg-card p-6 shadow-card lg:sticky lg:top-24" aria-label="Purchase">
      {item.price && (
        <p className="text-2xl font-semibold">
          {item.price.discountedMinor != null ? (
            <>
              {formatMinor(item.price.discountedMinor, item.price.currency)}{" "}
              <span className="text-base font-normal text-muted-foreground line-through">{formatMinor(item.price.amountMinor, item.price.currency)}</span>
            </>
          ) : (
            <>
              {formatMinor(item.price.amountMinor, item.price.currency)}
              <span className="text-base font-normal text-muted-foreground">{item.price.interval ? ` / ${item.price.interval}` : ""}</span>
            </>
          )}
        </p>
      )}
      {!item.price && <p className="text-lg font-semibold">{item.purchaseModel === "quotation" ? "Custom quotation" : "Contact for pricing"}</p>}
      <p className="mt-1 text-xs capitalize text-muted-foreground">{item.purchaseModel.replace("_", "-")} · {statusLabel[item.status]}</p>

      <div className="mt-5 space-y-3">
        {contactOnly || notLive ? (
          <LinkButton href={ask} className="w-full">{notLive ? "Ask about availability" : item.purchaseModel === "quotation" ? "Request a quote" : "Contact sales"}</LinkButton>
        ) : (
          (() => {
            const buyable = !item.sample ? item.plans.find((p) => p.prices.some((pr) => pr.currency === "INR" && !pr.interval)) : undefined;
            return buyable ? (
              <form action={addToCart} className="space-y-2">
                <input type="hidden" name="itemId" value={item.id} />
                <input type="hidden" name="planName" value={buyable.name} />
                <input type="hidden" name="next" value={`${base[item.kind]}/${item.slug}`} />
                <Button type="submit" className="h-11 w-full rounded-full">
                  {item.kind === "course" ? "Enrol now" : "Add to cart"}{item.plans.length > 1 ? ` · ${buyable.name}` : ""}
                </Button>
              </form>
            ) : (
              <>
                <Button disabled className="h-11 w-full rounded-full">
                  {item.kind === "course" ? "Enrol now" : item.kind === "agent" ? "Subscribe" : "Purchase"}
                </Button>
                <p className="text-xs text-muted-foreground">Online checkout is not available for this item. <Link href={ask} className="underline">Contact us</Link> to order.</p>
              </>
            );
          })()
        )}
        {item.demoUrl && (
          <LinkButton href={item.demoUrl} variant="outline" className="w-full" target="_blank" rel="noopener noreferrer">
            {item.kind === "agent" ? "Try the demo" : "Live demo"} <ExternalLink className="size-4" aria-hidden />
          </LinkButton>
        )}
      </div>
      {item.kind === "agent" && item.agentMode === "demo" && (
        <p className="mt-5 flex gap-2 rounded-lg bg-brand-soft p-3 text-xs text-foreground/80">
          <Info className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
          This is a demo agent. It is not a production service.
        </p>
      )}
    </aside>
  );
}

export function ItemDetail({ item, reviews = [] }: { item: CatalogDetail; reviews?: PublicReview[] }) {
  const embed = item.videoUrl ? videoEmbed(item.videoUrl) : null;
  const hero = item.images[0];
  const url = `${siteConfig.url}${base[item.kind]}/${item.slug}`;
  const offer = item.price && item.status === "available"
    ? { "@type": "Offer", price: ((item.price.discountedMinor ?? item.price.amountMinor) / 100).toFixed(2), priceCurrency: item.price.currency, url }
    : undefined;
  const ld =
    item.kind === "course"
      ? { "@type": "Course", name: item.title, description: item.summary, provider: { "@type": "Organization", name: siteConfig.name }, ...(offer && { offers: offer }) }
      : { "@type": "SoftwareApplication", name: item.title, description: item.summary, applicationCategory: "BusinessApplication", url, ...(offer && { offers: offer }) };
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", ...ld }} />
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: baseLabel[item.kind], href: base[item.kind] }, { label: item.title }]}
        eyebrow={item.category}
        title={item.title}
        description={item.summary}
      >
        <div className="mt-5 flex flex-wrap gap-2">
          <Badge variant="secondary">{statusLabel[item.status]}</Badge>
          {item.sample && <Badge variant="outline">Sample</Badge>}
          {item.courseType && <Badge variant="outline" className="capitalize">{item.courseType}</Badge>}
          {item.level && <Badge variant="outline">{item.level}</Badge>}
          {item.duration && <Badge variant="outline">{item.duration}</Badge>}
          {item.instructor && <Badge variant="outline">Instructor: {item.instructor}</Badge>}
        </div>
      </PageHeader>

      <Container className="grid gap-12 py-14 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-12">
          {embed ? (
            <div className="aspect-video overflow-hidden rounded-2xl border border-border">
              <iframe src={embed} title={`${item.title} video`} loading="lazy" allow="encrypted-media; picture-in-picture" allowFullScreen className="size-full" />
            </div>
          ) : hero ? (
            <Image src={hero.url} alt={hero.alt} width={1200} height={750} priority className="w-full rounded-2xl border border-border object-cover" />
          ) : null}
          {item.videoUrl && !embed && (
            <p className="text-sm"><a href={item.videoUrl} target="_blank" rel="noopener noreferrer" className="text-brand underline">Watch the video</a></p>
          )}
          {item.images.length > 1 && (
            <ul className="grid gap-4 sm:grid-cols-2">
              {item.images.slice(1).map((im) => (
                <li key={im.url}><Image src={im.url} alt={im.alt} width={600} height={375} loading="lazy" className="w-full rounded-xl border border-border" /></li>
              ))}
            </ul>
          )}

          <Text title="Overview" body={item.description || null} />
          <List title="Key features" items={item.features} />
          <List title="What you will learn" items={item.outcomes} />
          <List title="Modules" items={item.modules} />
          <List title="Prerequisites" items={item.prerequisites} />

          {item.curriculum.length > 0 && (
            <section>
              <h2 className="text-xl font-semibold">Curriculum</h2>
              <div className="mt-4 divide-y divide-border rounded-xl border border-border bg-card">
                {item.curriculum.map((m) => (
                  <details key={m.title} className="group p-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between font-medium">{m.title}<span className="text-xs text-muted-foreground">{m.lessons.length} lessons</span></summary>
                    <ul className="mt-3 space-y-1.5 pl-1 text-sm text-muted-foreground">{m.lessons.map((l) => <li key={l}>{l}</li>)}</ul>
                  </details>
                ))}
              </div>
            </section>
          )}

          {item.technologies.length > 0 && (
            <section>
              <h2 className="text-xl font-semibold">Technologies</h2>
              <ul className="mt-4 flex flex-wrap gap-2">{item.technologies.map((t) => <li key={t}><Badge variant="secondary">{t}</Badge></li>)}</ul>
            </section>
          )}
          <List title="System requirements" items={item.requirements} />

          {item.plans.length > 0 && (
            <section>
              <h2 className="text-xl font-semibold">Pricing plans</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {item.plans.map((p) => (
                  <div key={p.name} className="rounded-xl border border-border bg-card p-5">
                    <h3 className="font-semibold">{p.name}</h3>
                    {p.description && <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>}
                    <ul className="mt-2 space-y-1 text-sm">{p.prices.map((pr) => <li key={pr.currency + (pr.interval ?? "")} className="font-medium">{priceText(pr)}</li>)}</ul>
                    {p.features.length > 0 && <ul className="mt-3 space-y-1 text-sm text-muted-foreground">{p.features.map((f) => <li key={f}>• {f}</li>)}</ul>}
                  </div>
                ))}
              </div>
            </section>
          )}

          <Text title="Licensing" body={item.licensing} />
          <Text title="Installation" body={item.installation} />
          <Text title="Support" body={item.support} />

          {item.faqs.length > 0 && (
            <section>
              <h2 className="text-xl font-semibold">Frequently asked questions</h2>
              <div className="mt-4 divide-y divide-border rounded-xl border border-border bg-card">
                {item.faqs.map((f) => (
                  <details key={f.q} className="p-4"><summary className="cursor-pointer font-medium">{f.q}</summary><p className="mt-2 text-sm text-muted-foreground">{f.a}</p></details>
                ))}
              </div>
            </section>
          )}

          {reviews.length > 0 && (
            <section>
              <h2 className="mb-4 text-xl font-semibold">Reviews</h2>
              <ReviewCards reviews={reviews} />
            </section>
          )}
        </div>
        <PurchasePanel item={item} />
      </Container>
    </>
  );
}

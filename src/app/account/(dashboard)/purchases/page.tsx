import type { Metadata } from "next";
import Link from "next/link";
import { EmptySection } from "@/components/account/empty-section";
import { requireUser } from "@/server/auth/guards";
import { connectDb } from "@/server/db/connect";
import { Entitlement } from "@/server/db/models/commerce";

export const metadata: Metadata = { title: "My Purchases" };
export const dynamic = "force-dynamic";
const path = { product: "products", agent: "agentbook", course: "academy" } as const;

export default async function Page() {
  const user = await requireUser("/account/purchases");
  await connectDb();
  const rows = await Entitlement.find({ userId: user.id, status: "active" }).sort({ createdAt: -1 }).lean();
  if (!rows.length) return <EmptySection title="My Purchases" description="Items you purchase will be listed here." cta={{ label: "Browse products", href: "/products" }} />;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">My Purchases</h1>
      <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
        {rows.map((r) => (
          <li key={String(r._id)} className="flex items-center justify-between p-5 text-sm">
            <span className="font-medium">{r.title} <span className="font-normal capitalize text-muted-foreground">· {r.kind}</span></span>
            <Link href={`/${path[r.kind]}/${r.slug}`} className="text-brand hover:underline">View</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

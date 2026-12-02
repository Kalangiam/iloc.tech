import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { connectDb } from "@/server/db/connect";
import { ItemAccess } from "@/server/db/models/learning";
import { listEntitled } from "@/server/learning/access";

const path = { product: "products", agent: "agentbook", course: "academy" } as const;

/** Purchased products/agents with the launch link and instructions the admin attached. Server-only: data never reaches non-owners. */
export async function AccessList({ userId, kind, empty }: { userId: string; kind: "product" | "agent"; empty: React.ReactNode }) {
  const rows = await listEntitled(userId, kind);
  if (!rows.length) return <>{empty}</>;
  await connectDb();
  const access = await ItemAccess.find({ itemId: { $in: rows.map((r) => r.item._id) } }).lean();
  return (
    <ul className="grid gap-4">
      {rows.map(({ item }) => {
        const a = access.find((x) => String(x.itemId) === String(item._id));
        return (
          <li key={item.slug} className="space-y-2 rounded-2xl border border-border bg-card p-5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold">{item.title}{kind === "agent" && item.agentMode === "demo" && <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-xs font-normal">Demo</span>}</p>
              <Link href={`/${path[kind]}/${item.slug}`} className="text-brand hover:underline">Details</Link>
            </div>
            {a?.launchUrl && <a href={a.launchUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-brand hover:underline">{kind === "agent" ? "Launch" : "Open"} <ExternalLink className="size-4" aria-hidden /></a>}
            {a?.instructions && <p className="whitespace-pre-line text-muted-foreground">{a.instructions}</p>}
            {!a?.launchUrl && !a?.instructions && <p className="text-muted-foreground">Access details will be sent to you shortly. Contact support if you need them sooner.</p>}
          </li>
        );
      })}
    </ul>
  );
}

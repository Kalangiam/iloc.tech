import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { adminEnquiries } from "@/server/admin/queries";
import { setEnquiryStatus } from "@/server/admin/actions";
import { requirePermission } from "@/server/auth/guards";

export const metadata: Metadata = { title: "Enquiries" };
const next = { new: ["in_progress", "Start"], in_progress: ["closed", "Close"], closed: ["new", "Reopen"] } as const;

export default async function EnquiriesAdmin() {
  await requirePermission("enquiries:manage");
  const rows = await adminEnquiries();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Enquiries</h1>
      {rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">No enquiries yet.</p>
      ) : (
        <ul className="space-y-4">
          {rows.map((r) => (
            <li key={r._id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{r.name} <span className="font-normal text-muted-foreground">· {r.service}</span></p>
                  <p className="text-sm text-muted-foreground">
                    <a href={`mailto:${r.email}`} className="hover:underline">{r.email}</a>
                    {r.phone && ` · ${r.phone}`}{r.organization && ` · ${r.organization}`}{r.budget && ` · Budget: ${r.budget}`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs capitalize">{r.status.replace("_", " ")}</span>
                  <form action={setEnquiryStatus.bind(null, r._id, next[r.status as keyof typeof next][0])}>
                    <Button type="submit" size="sm" variant="outline">{next[r.status as keyof typeof next][1]}</Button>
                  </form>
                </div>
              </div>
              {/* Rendered as text by React (escaped); never as HTML. */}
              <p className="mt-3 whitespace-pre-wrap text-sm">{r.description}</p>
              <p className="mt-3 text-xs text-muted-foreground">{new Date(r.createdAt).toLocaleString("en-IN")}{r.ref && ` · about “${r.ref}”`}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

import type { Founder } from "@/server/site/settings";

export function FounderList({ founders }: { founders: Founder[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2">
      {founders.map((f) => (
        <li key={f.name} className="flex items-center gap-5 rounded-2xl border border-border bg-card p-6 shadow-card">
          {f.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={f.photoUrl} alt={f.name} width={80} height={80} className="size-20 shrink-0 rounded-full object-cover" />
          ) : (
            <span aria-hidden className="flex size-20 shrink-0 items-center justify-center rounded-full bg-secondary text-2xl font-semibold text-muted-foreground">
              {f.name[0]}
            </span>
          )}
          <div>
            <h3 className="text-lg font-semibold">{f.name}</h3>
            <p className="text-sm text-muted-foreground">{f.role}</p>
            {f.bio && <p className="mt-2 text-sm">{f.bio}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

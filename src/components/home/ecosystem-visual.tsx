import { Bot, GraduationCap, Package, Wrench } from "lucide-react";

const tiles = [
  { icon: Package, label: "Software", sub: "ERP & business apps", pos: "left-0 top-4 sm:top-6 sm:left-2", delay: "0ms" },
  { icon: Bot, label: "AgentBook", sub: "AI agent marketplace", pos: "right-0 top-28 sm:top-0", delay: "120ms" },
  { icon: GraduationCap, label: "Academy", sub: "Courses & masterclasses", pos: "left-0 bottom-24 sm:bottom-4 sm:left-10", delay: "240ms" },
  { icon: Wrench, label: "Services", sub: "Custom development", pos: "right-0 bottom-2 sm:bottom-10 sm:right-4", delay: "360ms" },
];

/** Abstract product-ecosystem illustration: four pillars orbiting one platform. No stock imagery. */
export function EcosystemVisual() {
  return (
    <div aria-hidden className="relative mx-auto aspect-[4/5] sm:aspect-[5/4] w-full max-w-xl">
      <div className="absolute inset-6 rounded-[2rem] border border-border bg-gradient-to-br from-card to-brand-soft/70 shadow-card" />
      <svg className="absolute inset-0 hidden size-full text-border sm:block" viewBox="0 0 500 400" fill="none">
        <path d="M250 200 L90 80 M250 200 L410 70 M250 200 L110 320 M250 200 L390 310" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 6" />
      </svg>
      <div className="absolute left-1/2 top-1/2 flex size-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-3xl bg-primary text-primary-foreground shadow-card">
        <span className="text-xl font-semibold tracking-tight">iloc</span>
      </div>
      {tiles.map(({ icon: Icon, label, sub, pos, delay }) => (
        <div
          key={label}
          style={{ animationDelay: delay }}
          className={`absolute ${pos} flex w-44 animate-[tile-in_600ms_ease-out_both] items-center gap-3 rounded-2xl border border-border bg-card/95 p-3 shadow-card backdrop-blur`}
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <Icon className="size-[18px]" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold leading-tight">{label}</span>
            <span className="block text-xs leading-snug text-muted-foreground">{sub}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

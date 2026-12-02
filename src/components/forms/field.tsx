import { Label } from "@/components/ui/label";

export function Field({ id, label, error, required, hint, children }: { id: string; label: string; error?: string; required?: boolean; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}{required && <span className="text-destructive"> *</span>}</Label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p id={`${id}-error`} role="alert" className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

/** aria props wiring an input to its error message. */
export const invalid = (id: string, error?: string) =>
  ({ "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-error` : undefined }) as const;

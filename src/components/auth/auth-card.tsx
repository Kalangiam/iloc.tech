import { Container } from "@/components/layout/container";

export function AuthCard({ title, description, children, footer }: { title: string; description?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <Container className="flex justify-center py-16 sm:py-24">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-semibold">{title}</h1>
        {description && <p className="mt-2 text-sm text-muted-foreground">{description}</p>}
        <div className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">{children}</div>
        {footer && <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>}
      </div>
    </Container>
  );
}

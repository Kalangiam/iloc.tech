import { Container } from "./container";
import { LinkButton } from "@/components/ui/link-button";

/** Honest placeholder for routes whose real page lands in a later phase. */
export function ComingSoon({ title, phase }: { title: string; phase: string }) {
  return (
    <Container className="py-28 text-center">
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-brand">{phase}</p>
      <h1 className="mt-3 text-4xl font-semibold">{title}</h1>
      <p className="mx-auto mt-4 max-w-md text-muted-foreground">
        This page is under construction and will be available soon.
      </p>
      <LinkButton href="/" variant="outline" className="mt-8">Back to home</LinkButton>
    </Container>
  );
}

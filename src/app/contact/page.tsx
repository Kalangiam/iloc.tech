import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { getSiteSettings } from "@/server/site/settings";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with iloc.tech about products, AgentBook, the Academy or a custom project.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ item?: string }> }) {
  const { item } = await searchParams;
  const ref = item && /^[a-z0-9-]{1,100}$/.test(item) ? item : undefined;
  const { email, phone, address } = (await getSiteSettings()).contact;
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let's talk"
        description={ref ? `Your enquiry will reference “${ref}”.` : "Questions about a product, a course or a custom build? Send us a message."}
        crumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
      />
      <Container className="grid gap-12 py-14 lg:grid-cols-[1fr_320px]">
        <EnquiryForm refSlug={ref} defaultService={ref ? "Other / not sure yet" : undefined} />
        <aside className="space-y-5 text-sm">
          <h2 className="text-lg font-semibold">Direct contact</h2>
          {email || phone || address ? (
            <ul className="space-y-3 text-muted-foreground">
              {email && <li className="flex gap-2"><Mail className="size-4 shrink-0" aria-hidden /><a className="hover:text-foreground" href={`mailto:${email}`}>{email}</a></li>}
              {phone && <li className="flex gap-2"><Phone className="size-4 shrink-0" aria-hidden /><a className="hover:text-foreground" href={`tel:${phone}`}>{phone}</a></li>}
              {address && <li className="flex gap-2"><MapPin className="size-4 shrink-0" aria-hidden />{address}</li>}
            </ul>
          ) : (
            <p className="text-muted-foreground">Please use the form and we will reply to the email address you provide.</p>
          )}
        </aside>
      </Container>
    </>
  );
}

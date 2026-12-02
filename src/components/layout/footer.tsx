import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { footerNav } from "@/config/nav";
import { siteConfig, type SocialKey } from "@/config/site";
import { getSiteSettings } from "@/server/site/settings";
import { Container } from "./container";

const socialLabels: Record<SocialKey, string> = {
  linkedin: "LinkedIn",
  instagram: "Instagram",
  youtube: "YouTube",
  x: "X",
  github: "GitHub",
};

export async function Footer() {
  const { contact, social, founders } = await getSiteSettings();
  const socials = (Object.keys(social) as SocialKey[]).filter((k) => social[k]);

  return (
    <footer className="border-t border-border bg-background">
      <Container className="py-14">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(5,1fr)]">
          <div>
            <p className="text-lg font-semibold tracking-tight">
              iloc<span className="text-brand">.tech</span>
            </p>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">{siteConfig.description}</p>
            <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
              {contact.email && (
                <li className="flex items-center gap-2">
                  <Mail className="size-4" />
                  <a href={`mailto:${contact.email}`} className="hover:text-foreground">{contact.email}</a>
                </li>
              )}
              {contact.phone && (
                <li className="flex items-center gap-2">
                  <Phone className="size-4" />
                  <a href={`tel:${contact.phone}`} className="hover:text-foreground">{contact.phone}</a>
                </li>
              )}
            </ul>
            {socials.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-4 text-sm">
                {socials.map((k) => (
                  <li key={k}>
                    <a href={social[k]!} rel="noopener noreferrer" target="_blank" className="text-muted-foreground hover:text-foreground">
                      {socialLabels[k]}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {Object.entries(footerNav).map(([heading, links]) => (
            <nav key={heading} aria-label={heading}>
              <h2 className="text-sm font-semibold">{heading}</h2>
              <ul className="mt-4 space-y-3 text-sm">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-muted-foreground transition-colors hover:text-foreground">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground">
          <p>© {siteConfig.name}. All rights reserved.</p>
          <p>Founded by {founders.map((f) => f.name).join(" & ")}</p>
        </div>
      </Container>
    </footer>
  );
}

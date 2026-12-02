/**
 * Central, editable site configuration.
 * Everything here is a DEFAULT. Phase 5 moves these values into the SiteSettings
 * collection so admins can edit them without code. Components must read from here
 * (or from SiteSettings later), never hardcode contact details.
 *
 * Contact values are intentionally null until the founders supply them:
 * UI renders nothing for a null value instead of showing invented data.
 */
export const siteConfig = {
  name: "iloc.tech",
  tagline: "Technology That Builds Possibilities.",
  description:
    "Software products, intelligent AI applications and practical learning experiences built for the next generation of businesses and developers.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://iloc.tech",
  contact: {
    phone: null as string | null,
    email: null as string | null,
    address: null as string | null,
  },
  social: {
    linkedin: null as string | null,
    instagram: null as string | null,
    youtube: null as string | null,
    x: null as string | null,
    github: null as string | null,
  },
  founders: [
    { name: "Kalangiam", role: "Founder", bio: null as string | null, photo: null as string | null },
    { name: "Nihmadullah", role: "Founder", bio: null as string | null, photo: null as string | null },
  ],
} as const;

export type SocialKey = keyof typeof siteConfig.social;

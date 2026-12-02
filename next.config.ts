import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

/**
 * Content-Security-Policy. Next.js injects small inline bootstrap scripts, so script-src needs
 * 'unsafe-inline' unless nonces are wired through middleware (a later hardening step). Everything else is
 * locked to our own origin plus the exact third parties we use: YouTube/Vimeo embeds and Razorpay checkout.
 * Stripe uses a full-page redirect, so it needs no CSP allowance.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"} https://checkout.razorpay.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.razorpay.com",
  "font-src 'self' data:",
  `connect-src 'self' https://*.razorpay.com${isProd ? "" : " ws: wss:"}`,
  "frame-src https://www.youtube-nocookie.com https://player.vimeo.com https://api.razorpay.com https://checkout.razorpay.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isProd ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(self)" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  ...(isProd ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Admin uploads arrive through Server Actions. Vercel rejects request bodies over 4.5 MB, so stay under it (add large images one or two at a time).
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  images: {
    // Add the storage host (Vercel Blob / S3 / R2) here when uploads go live (Phase 5).
    remotePatterns: [],
  },
  async headers() {
    // /media/* sets its own stricter headers (sandboxed CSP) in the route handler.
    return [{ source: "/((?!media/).*)", headers: securityHeaders }];
  },
};

export default nextConfig;

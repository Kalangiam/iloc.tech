import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Admin uploads arrive through Server Actions; allow a few images per request.
  experimental: { serverActions: { bodySizeLimit: "30mb" } },
  images: {
    // Add the storage host (Vercel Blob / S3 / R2) here when uploads go live (Phase 5).
    remotePatterns: [],
  },
};

export default nextConfig;

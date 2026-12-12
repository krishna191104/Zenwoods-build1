import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pre-render pages as static shells; data is cached with `use cache` (see src/lib/sanity/fetch.ts).
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Handover guide: WebP (AVIF optional) at quality 75–80.
    formats: ["image/avif", "image/webp"],
    qualities: [75, 80],
    remotePatterns: [new URL("https://cdn.sanity.io/images/**")],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // photos are already sized and compressed by scripts/prepare-assets.py
  images: { unoptimized: true },
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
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

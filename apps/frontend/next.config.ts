import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // E2E は NEXT_DIST_DIR=.next-e2e にして、手元の .next（API URL 埋め込み）を汚さない
  distDir: process.env.NEXT_DIST_DIR || ".next",
  outputFileTracingIncludes: {
    "/about": ["./content/about.md"],
  },
};

export default nextConfig;

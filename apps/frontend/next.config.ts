import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/about": ["./content/about.md"],
  },
};

export default nextConfig;

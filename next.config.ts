import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every page in this app is per-user (it reads the Supabase session cookie),
  // so Cache Components / Partial Prefetching add little and complicate auth.
  // Pages render dynamically on each request instead.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "lh3.googleusercontent.com" }],
  },
};

export default nextConfig;

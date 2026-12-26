import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        // What somebody searched for doesn't travel to other sites.
        { key: "Referrer-Policy", value: "same-origin" },
        // No other site can lay its own page over the buttons of this one.
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
        { key: "X-Content-Type-Options", value: "nosniff" },
      ],
    },
  ],
};

export default nextConfig;

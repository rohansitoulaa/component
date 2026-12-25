import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  headers: async () => [
    {
      source: "/:path*",
      // What somebody searched for doesn't travel to other sites.
      headers: [{ key: "Referrer-Policy", value: "same-origin" }],
    },
  ],
};

export default nextConfig;

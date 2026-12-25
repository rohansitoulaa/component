import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // For the sample photos. Remove it once they are your own.
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
};

export default nextConfig;

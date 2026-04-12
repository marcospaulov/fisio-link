import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Webpack build is more stable for monorepos on Vercel for now */
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;

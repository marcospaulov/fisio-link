import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Webpack build is more stable for monorepos on Vercel for now */
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
    ],
  },
};

export default nextConfig;

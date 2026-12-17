import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Parent folder has its own package-lock.json. Pin the root so Turbopack
  // does not walk every project under F:\Web Projects while compiling.
  turbopack: {
    root: process.cwd(),
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;

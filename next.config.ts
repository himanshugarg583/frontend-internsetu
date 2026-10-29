import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Allow opening the dev server from LAN/WSL addresses (e.g. http://172.17.240.1:3000).
  allowedDevOrigins: ["172.17.240.1", "192.168.*.*", "10.*.*.*"],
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

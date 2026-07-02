import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  // Prevent firebase-admin from being bundled (should run on Node.js runtime only)
  serverExternalPackages: ["firebase-admin"],
};

export default nextConfig;

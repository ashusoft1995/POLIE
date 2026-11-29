import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    turbopack: {
      resolveExtensionsWithoutIndex: ['ts', 'tsx', 'js', 'jsx', 'mjs', 'mjsx'],
    },
  },
};

export default nextConfig;

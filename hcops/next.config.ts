import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Disable static optimization to prevent memory issues on free tier
  staticPageGenerationTimeout: 0,
  productionBrowserSourceMaps: false,
};

export default nextConfig;


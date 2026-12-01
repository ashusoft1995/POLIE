import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Render.com specific configuration
  swcMinify: true,
  productionBrowserSourceMaps: false,
  // Disable static optimization to prevent memory issues on free tier
  staticPageGenerationTimeout: 0,
};

export default nextConfig;

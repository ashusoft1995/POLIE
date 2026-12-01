import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Disable static optimization - pages use middleware and client features
  output: "standalone",
  productionBrowserSourceMaps: false,
};

export default nextConfig;


import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow all domains to be handled by middleware
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "POST, OPTIONS" },
          { key: "Access-Control-Allow-Headers", value: "Content-Type" },
        ],
      },
      { source: '/(.*)', headers: [{ key: 'Strict-Transport-Security', value: 'max-age=31536000' }] },
    ];
  },
};

export default nextConfig;

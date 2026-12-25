import type { NextConfig } from "next";

const backendOrigin = (
  process.env.BACKEND_API_BASE_URL ?? "http://localhost:8080/api/v1"
)
  .replace(/\/api\/v1\/?$/, "")
  .replace(/\/+$/, "");

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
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
  async rewrites() {
    return [
      {
        source: "/uploads/user-photos/:path*",
        destination: `${backendOrigin}/uploads/user-photos/:path*`,
      },
      {
        source: "/uploads/order-files/:path*",
        destination: `${backendOrigin}/uploads/order-files/:path*`,
      },
      {
        source: "/uploads/topups/:path*",
        destination: `${backendOrigin}/uploads/topups/:path*`,
      },
    ];
  },
};

export default nextConfig;

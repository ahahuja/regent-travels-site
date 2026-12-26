import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The 3D models in public/v5 are stored gzipped (gzip -9 -n); the browser unpacks them by itself.
  headers: async () => [{ source: "/v5/:path*.bin", headers: [{ key: "Content-Encoding", value: "gzip" }] }],
};

export default nextConfig;

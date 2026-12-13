import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // v3 is now the homepage (Arun, 13 Dec).
  async redirects() {
    return [{ source: '/v3', destination: '/', permanent: false }];
  },
};

export default nextConfig;

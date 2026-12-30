import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "framerusercontent.com" }],
  },
  async redirects() {
    return [
      { source: "/work/nescaf%C3%A9-outlet-frachise-page", destination: "/work/nescafe-outlet-franchise", permanent: true },
      { source: "/work/nescafe-outlet-frachise-page", destination: "/work/nescafe-outlet-franchise", permanent: true },
      { source: "/work/nescafé-outlet-frachise-page", destination: "/work/nescafe-outlet-franchise", permanent: true },
    ];
  },
};

export default nextConfig;

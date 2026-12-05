import type { NextConfig } from "next";

// Who may show the Studio in a frame: the site itself and the team workspace.
const studioFrames = "frame-ancestors 'self' https://workspace.snyamson.com";

const nextConfig: NextConfig = {
  async headers() {
    return ["/studio", "/studio/:path*"].map((source) => ({
      source,
      headers: [{ key: "Content-Security-Policy", value: studioFrames }],
    }));
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/images/**",
      },
    ],
  },
};

export default nextConfig;

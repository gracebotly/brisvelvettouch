import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{
      source: "/:path*",
      has: [{ type: "host", value: "www\\.brisvelvettouch\\.com" }],
      destination: "https://brisvelvettouch.com/:path*",
      permanent: true,
    }];
  },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        ...(process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production"
          ? [{ key: "X-Robots-Tag", value: "noindex" }] : []),
      ],
    }];
  },
};

export default nextConfig;

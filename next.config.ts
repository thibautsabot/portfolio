import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  // The old site had a /github page. Old /blog/<file name> URLs are redirected in the blog route.
  async redirects() {
    return [{ source: "/github", destination: "/#projects", permanent: true }];
  },
};

export default nextConfig;

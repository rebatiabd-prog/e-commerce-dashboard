import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@prisma/client", "pg", "@prisma/adapter-pg"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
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
        source: "/boutique",
        destination: "/products",
      },
      {
        source: "/pc-builder",
        destination: "/configurateur",
      },
      {
        source: "/suivi",
        destination: "/track",
      },
      {
        source: "/suivi-commande",
        destination: "/track",
      },
    ];
  },
};

export default nextConfig;
